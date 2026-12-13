#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "EtherEnemyCharacter.generated.h"

class URPGAttributeComponent;

UCLASS()
class ECHOOFETHER_API AEtherEnemyCharacter : public ACharacter
{
    GENERATED_BODY()

public:
    AEtherEnemyCharacter();

    virtual float TakeDamage(float DamageAmount, FDamageEvent const& DamageEvent,
        AController* EventInstigator, AActor* DamageCauser) override;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Components")
    TObjectPtr<URPGAttributeComponent> Attributes;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Enemy|AI", meta=(ClampMin="100.0"))
    float AggroRange = 1000.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Enemy|AI", meta=(ClampMin="50.0"))
    float AttackRange = 175.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Enemy|Combat", meta=(ClampMin="0.0"))
    float AttackDamage = 8.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Enemy|Combat", meta=(ClampMin="0.1"))
    float AttackInterval = 1.8f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Enemy|Identity")
    FName EnemyType = TEXT("EtherSlime");

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Enemy|Rewards", meta=(ClampMin="0"))
    int32 ExperienceReward = 25;

protected:
    virtual void BeginPlay() override;

private:
    void UpdateEnemyAI();

    FTimerHandle AIUpdateTimer;
    float NextAttackTime = 0.0f;
    bool bDefeated = false;
};
