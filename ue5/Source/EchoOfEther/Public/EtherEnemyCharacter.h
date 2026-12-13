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

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Enemy|Rewards", meta=(ClampMin="0"))
    int32 ExperienceReward = 25;

private:
    bool bDefeated = false;
};
