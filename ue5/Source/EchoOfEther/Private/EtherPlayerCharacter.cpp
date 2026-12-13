#include "EtherPlayerCharacter.h"
#include "RPGAttributeComponent.h"
#include "RPGCombatComponent.h"
#include "RPGQuestComponent.h"
#include "EtherSaveGame.h"
#include "EtherQuestGiver.h"
#include "EngineUtils.h"
#include "Kismet/GameplayStatics.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Components/InputComponent.h"

AEtherPlayerCharacter::AEtherPlayerCharacter()
{
    PrimaryActorTick.bCanEverTick = false;

    bUseControllerRotationPitch = false;
    bUseControllerRotationYaw = false;
    bUseControllerRotationRoll = false;

    GetCharacterMovement()->bOrientRotationToMovement = true;
    GetCharacterMovement()->RotationRate = FRotator(0.0f, 540.0f, 0.0f);
    GetCharacterMovement()->MaxWalkSpeed = BaseMoveSpeed;
    GetCharacterMovement()->BrakingDecelerationWalking = 1800.0f;
    GetCharacterMovement()->JumpZVelocity = 500.0f;

    CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
    CameraBoom->SetupAttachment(RootComponent);
    CameraBoom->TargetArmLength = 420.0f;
    CameraBoom->SetRelativeLocation(FVector(0.0f, 0.0f, 70.0f));
    CameraBoom->bUsePawnControlRotation = true;
    CameraBoom->bEnableCameraLag = true;
    CameraBoom->CameraLagSpeed = 8.0f;

    FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
    FollowCamera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
    FollowCamera->bUsePawnControlRotation = false;

    Attributes = CreateDefaultSubobject<URPGAttributeComponent>(TEXT("RPGAttributes"));
    Combat = CreateDefaultSubobject<URPGCombatComponent>(TEXT("RPGCombat"));
    QuestLog = CreateDefaultSubobject<URPGQuestComponent>(TEXT("QuestLog"));
}

void AEtherPlayerCharacter::BeginPlay()
{
    Super::BeginPlay();
    GetCharacterMovement()->MaxWalkSpeed = BaseMoveSpeed;
    LoadProgress();
}

void AEtherPlayerCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
    Super::SetupPlayerInputComponent(PlayerInputComponent);
    check(PlayerInputComponent);

    PlayerInputComponent->BindAxis(TEXT("MoveForward"), this, &AEtherPlayerCharacter::MoveForward);
    PlayerInputComponent->BindAxis(TEXT("MoveRight"), this, &AEtherPlayerCharacter::MoveRight);
    PlayerInputComponent->BindAxis(TEXT("Turn"), this, &AEtherPlayerCharacter::TurnCamera);
    PlayerInputComponent->BindAxis(TEXT("LookUp"), this, &AEtherPlayerCharacter::LookCamera);
    PlayerInputComponent->BindAction(TEXT("Jump"), IE_Pressed, this, &ACharacter::Jump);
    PlayerInputComponent->BindAction(TEXT("Jump"), IE_Released, this, &ACharacter::StopJumping);
    PlayerInputComponent->BindAction(TEXT("Interact"), IE_Pressed, this, &AEtherPlayerCharacter::Interact);
    if (Combat)
    {
        PlayerInputComponent->BindAction(TEXT("BasicAttack"), IE_Pressed, Combat, &URPGCombatComponent::BasicAttack);
        PlayerInputComponent->BindAction(TEXT("EtherSkill"), IE_Pressed, Combat, &URPGCombatComponent::EtherSkill);
        PlayerInputComponent->BindAction(TEXT("Dodge"), IE_Pressed, Combat, &URPGCombatComponent::Dodge);
    }
}

void AEtherPlayerCharacter::MoveForward(float Value)
{
    if (!Controller || FMath::IsNearlyZero(Value)) return;
    const FRotator YawRotation(0.0f, Controller->GetControlRotation().Yaw, 0.0f);
    AddMovementInput(FRotationMatrix(YawRotation).GetUnitAxis(EAxis::X), Value);
}

void AEtherPlayerCharacter::MoveRight(float Value)
{
    if (!Controller || FMath::IsNearlyZero(Value)) return;
    const FRotator YawRotation(0.0f, Controller->GetControlRotation().Yaw, 0.0f);
    AddMovementInput(FRotationMatrix(YawRotation).GetUnitAxis(EAxis::Y), Value);
}

void AEtherPlayerCharacter::TurnCamera(float Value)
{
    AddControllerYawInput(Value);
}

void AEtherPlayerCharacter::LookCamera(float Value)
{
    AddControllerPitchInput(Value);
}

bool AEtherPlayerCharacter::SaveProgress()
{
    if (!Attributes || !QuestLog) return false;

    UEtherSaveGame* SaveData = Cast<UEtherSaveGame>(
        UGameplayStatics::CreateSaveGameObject(UEtherSaveGame::StaticClass()));
    if (!SaveData) return false;

    SaveData->PlayerLocation = GetActorLocation();
    SaveData->PlayerRotation = GetActorRotation();
    SaveData->PlayerLevel = Attributes->Level;
    SaveData->PlayerExperience = Attributes->Experience;
    SaveData->PlayerHealth = Attributes->Health;
    SaveData->PlayerMaxHealth = Attributes->MaxHealth;
    SaveData->PlayerMana = Attributes->Mana;
    SaveData->PlayerMaxMana = Attributes->MaxMana;
    SaveData->bSlimeHuntAccepted = QuestLog->bSlimeHuntAccepted;
    SaveData->bSlimeHuntCompleted = QuestLog->bSlimeHuntCompleted;
    SaveData->SlimesDefeated = QuestLog->SlimesDefeated;

    return UGameplayStatics::SaveGameToSlot(SaveData, TEXT("EchoOfEther_Player"), 0);
}

bool AEtherPlayerCharacter::LoadProgress()
{
    if (!Attributes || !QuestLog ||
        !UGameplayStatics::DoesSaveGameExist(TEXT("EchoOfEther_Player"), 0))
        return false;

    USaveGame* LoadedObject = UGameplayStatics::LoadGameFromSlot(TEXT("EchoOfEther_Player"), 0);
    const UEtherSaveGame* SaveData = Cast<UEtherSaveGame>(LoadedObject);
    if (!SaveData) return false;

    Attributes->Level = FMath::Max(1, SaveData->PlayerLevel);
    Attributes->Experience = FMath::Max(0, SaveData->PlayerExperience);
    Attributes->MaxHealth = FMath::Max(1.0f, SaveData->PlayerMaxHealth);
    Attributes->Health = FMath::Clamp(SaveData->PlayerHealth, 1.0f, Attributes->MaxHealth);
    Attributes->MaxMana = FMath::Max(1.0f, SaveData->PlayerMaxMana);
    Attributes->Mana = FMath::Clamp(SaveData->PlayerMana, 0.0f, Attributes->MaxMana);
    QuestLog->RestoreQuestState(SaveData->bSlimeHuntAccepted,
        SaveData->bSlimeHuntCompleted, SaveData->SlimesDefeated);
    SetActorLocationAndRotation(SaveData->PlayerLocation, SaveData->PlayerRotation,
        false, nullptr, ETeleportType::TeleportPhysics);
    Attributes->OnAttributesChanged.Broadcast();
    return true;
}

void AEtherPlayerCharacter::Interact()
{
    if (!GetWorld()) return;

    AEtherQuestGiver* BestCandidate = nullptr;
    float BestDistance = TNumericLimits<float>::Max();
    const FVector Forward = GetActorForwardVector();

    for (TActorIterator<AEtherQuestGiver> It(GetWorld()); It; ++It)
    {
        AEtherQuestGiver* Candidate = *It;
        if (!IsValid(Candidate)) continue;

        const FVector ToNPC = Candidate->GetActorLocation() - GetActorLocation();
        const float Distance = ToNPC.Size();
        if (Distance > Candidate->InteractionRadius || Distance >= BestDistance) continue;

        const float FacingDot = FVector::DotProduct(Forward, ToNPC.GetSafeNormal());
        if (FacingDot < 0.15f) continue;

        BestCandidate = Candidate;
        BestDistance = Distance;
    }

    if (BestCandidate) BestCandidate->Interact(this);
}
