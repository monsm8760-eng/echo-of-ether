#include "EtherEnemyCharacter.h"
#include "RPGAttributeComponent.h"
#include "EtherPlayerCharacter.h"
#include "RPGQuestComponent.h"
#include "AIController.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Kismet/GameplayStatics.h"
#include "TimerManager.h"

AEtherEnemyCharacter::AEtherEnemyCharacter()
{
    PrimaryActorTick.bCanEverTick = false;
    Attributes = CreateDefaultSubobject<URPGAttributeComponent>(TEXT("RPGAttributes"));
    Attributes->MaxHealth = 65.0f;
    Attributes->Health = 65.0f;

    GetCharacterMovement()->MaxWalkSpeed = 260.0f;
    AIControllerClass = AAIController::StaticClass();
    AutoPossessAI = EAutoPossessAI::PlacedInWorldOrSpawned;
}

void AEtherEnemyCharacter::BeginPlay()
{
    Super::BeginPlay();
    GetWorldTimerManager().SetTimer(AIUpdateTimer, this,
        &AEtherEnemyCharacter::UpdateEnemyAI, 0.25f, true);
}

void AEtherEnemyCharacter::UpdateEnemyAI()
{
    if (bDefeated || !Attributes || !Attributes->IsAlive()) return;

    AEtherPlayerCharacter* Player =
        Cast<AEtherPlayerCharacter>(UGameplayStatics::GetPlayerCharacter(this, 0));
    if (!Player || !Player->Attributes || !Player->Attributes->IsAlive()) return;

    const float Distance = FVector::Dist(GetActorLocation(), Player->GetActorLocation());
    if (Distance > AggroRange)
    {
        if (AAIController* AI = Cast<AAIController>(GetController())) AI->StopMovement();
        return;
    }

    if (Distance > AttackRange)
    {
        if (AAIController* AI = Cast<AAIController>(GetController()))
            AI->MoveToActor(Player, AttackRange * 0.8f);
        return;
    }

    if (AAIController* AI = Cast<AAIController>(GetController())) AI->StopMovement();

    const FVector ToPlayer = Player->GetActorLocation() - GetActorLocation();
    const FRotator Facing(0.0f, ToPlayer.Rotation().Yaw, 0.0f);
    SetActorRotation(FMath::RInterpTo(GetActorRotation(), Facing, 0.25f, 8.0f));

    const float Now = GetWorld() ? GetWorld()->GetTimeSeconds() : 0.0f;
    if (Now >= NextAttackTime)
    {
        Player->Attributes->ApplyDamage(AttackDamage);
        NextAttackTime = Now + AttackInterval;
    }
}

float AEtherEnemyCharacter::TakeDamage(float DamageAmount, FDamageEvent const& DamageEvent,
    AController* EventInstigator, AActor* DamageCauser)
{
    if (bDefeated || !Attributes || DamageAmount <= 0.0f) return 0.0f;

    const float AppliedDamage = Attributes->ApplyDamage(DamageAmount);
    if (!Attributes->IsAlive())
    {
        bDefeated = true;
        GetWorldTimerManager().ClearTimer(AIUpdateTimer);
        GetCharacterMovement()->DisableMovement();
        SetActorEnableCollision(false);

        if (AAIController* AI = Cast<AAIController>(GetController())) AI->StopMovement();

        if (AEtherPlayerCharacter* Player =
            Cast<AEtherPlayerCharacter>(UGameplayStatics::GetPlayerCharacter(this, 0)))
        {
            if (Player->Attributes) Player->Attributes->AddExperience(ExperienceReward);
            if (Player->QuestLog) Player->QuestLog->RegisterEnemyDefeated(EnemyType);
            Player->SaveProgress();
        }

        SetLifeSpan(2.0f);
    }
    return AppliedDamage;
}
