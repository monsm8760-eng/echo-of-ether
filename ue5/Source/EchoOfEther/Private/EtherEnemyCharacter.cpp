#include "EtherEnemyCharacter.h"
#include "RPGAttributeComponent.h"
#include "EtherPlayerCharacter.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Kismet/GameplayStatics.h"

AEtherEnemyCharacter::AEtherEnemyCharacter()
{
    PrimaryActorTick.bCanEverTick = false;
    Attributes = CreateDefaultSubobject<URPGAttributeComponent>(TEXT("RPGAttributes"));
    Attributes->MaxHealth = 65.0f;
    Attributes->Health = 65.0f;
    GetCharacterMovement()->MaxWalkSpeed = 260.0f;
}

float AEtherEnemyCharacter::TakeDamage(float DamageAmount, FDamageEvent const& DamageEvent,
    AController* EventInstigator, AActor* DamageCauser)
{
    if (bDefeated || !Attributes || DamageAmount <= 0.0f) return 0.0f;

    const float AppliedDamage = Attributes->ApplyDamage(DamageAmount);
    if (!Attributes->IsAlive())
    {
        bDefeated = true;
        GetCharacterMovement()->DisableMovement();
        SetActorEnableCollision(false);

        if (AEtherPlayerCharacter* Player = Cast<AEtherPlayerCharacter>(UGameplayStatics::GetPlayerCharacter(this, 0)))
        {
            if (Player->Attributes) Player->Attributes->AddExperience(ExperienceReward);
        }

        SetLifeSpan(2.0f);
    }
    return AppliedDamage;
}
