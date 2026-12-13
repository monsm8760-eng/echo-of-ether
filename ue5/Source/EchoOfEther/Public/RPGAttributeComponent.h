#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "RPGAttributeComponent.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE(FOnRPGAttributesChanged);

UCLASS(ClassGroup=(RPG), meta=(BlueprintSpawnableComponent))
class ECHOOFETHER_API URPGAttributeComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    URPGAttributeComponent();

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Progression", meta=(ClampMin="1"))
    int32 Level = 1;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Progression", meta=(ClampMin="0"))
    int32 Experience = 0;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Vitals", meta=(ClampMin="1.0"))
    float MaxHealth = 100.0f;

    UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Category="RPG|Vitals")
    float Health = 100.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Vitals", meta=(ClampMin="1.0"))
    float MaxMana = 100.0f;

    UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Category="RPG|Vitals")
    float Mana = 100.0f;

    UPROPERTY(BlueprintAssignable, Category="RPG|Events")
    FOnRPGAttributesChanged OnAttributesChanged;

    UFUNCTION(BlueprintCallable, Category="RPG|Vitals")
    float ApplyDamage(float Amount);

    UFUNCTION(BlueprintCallable, Category="RPG|Vitals")
    float RestoreHealth(float Amount);

    UFUNCTION(BlueprintCallable, Category="RPG|Vitals")
    float RestoreMana(float Amount);

    UFUNCTION(BlueprintCallable, Category="RPG|Vitals")
    bool SpendMana(float Amount);

    UFUNCTION(BlueprintCallable, Category="RPG|Progression")
    void AddExperience(int32 Amount);

    UFUNCTION(BlueprintPure, Category="RPG|Vitals")
    bool IsAlive() const { return Health > 0.0f; }

private:
    int32 ExperienceToNextLevel() const;
};
