#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "EtherPlayerCharacter.generated.h"

class USpringArmComponent;
class UCameraComponent;
class URPGAttributeComponent;
class URPGCombatComponent;
class URPGQuestComponent;

UCLASS()
class ECHOOFETHER_API AEtherPlayerCharacter : public ACharacter
{
    GENERATED_BODY()

public:
    AEtherPlayerCharacter();

    virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Components")
    TObjectPtr<USpringArmComponent> CameraBoom;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Components")
    TObjectPtr<UCameraComponent> FollowCamera;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Components")
    TObjectPtr<URPGAttributeComponent> Attributes;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Components")
    TObjectPtr<URPGCombatComponent> Combat;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Components")
    TObjectPtr<URPGQuestComponent> QuestLog;

    UFUNCTION(BlueprintCallable, Category="RPG|Save")
    bool SaveProgress();

    UFUNCTION(BlueprintCallable, Category="RPG|Save")
    bool LoadProgress();

    UFUNCTION(BlueprintCallable, Category="RPG|Interaction")
    void Interact();

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Movement")
    float BaseMoveSpeed = 500.0f;

protected:
    virtual void BeginPlay() override;
    void MoveForward(float Value);
    void MoveRight(float Value);
    void TurnCamera(float Value);
    void LookCamera(float Value);
};
