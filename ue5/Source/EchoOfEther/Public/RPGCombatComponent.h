#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "RPGCombatComponent.generated.h"

UCLASS(ClassGroup=(RPG), meta=(BlueprintSpawnableComponent))
class ECHOOFETHER_API URPGCombatComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    URPGCombatComponent();

    // These functions are also callable from UMG touch buttons.
    UFUNCTION(BlueprintCallable, Category="RPG|Combat")
    void BasicAttack();

    UFUNCTION(BlueprintCallable, Category="RPG|Combat")
    void EtherSkill();

    UFUNCTION(BlueprintCallable, Category="RPG|Combat")
    void Dodge();

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Combat")
    float AttackRange = 220.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Combat")
    float AttackRadius = 85.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Combat")
    float BaseAttackDamage = 18.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Combat")
    float SkillDamage = 42.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Combat")
    float SkillManaCost = 20.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Combat")
    float AttackCooldown = 0.42f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Combat")
    float SkillCooldown = 5.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Movement")
    float DodgeStrength = 850.0f;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Movement")
    float DodgeCooldown = 1.2f;

private:
    bool TraceForward(float Radius, FHitResult& OutHit) const;
    void DealHitDamage(float Damage) const;

    float NextAttackTime = 0.0f;
    float NextSkillTime = 0.0f;
    float NextDodgeTime = 0.0f;
    float LastAttackTime = -100.0f;
    int32 ComboStep = 0;
};
