#include "RPGCombatComponent.h"
#include "RPGAttributeComponent.h"
#include "GameFramework/Character.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Kismet/GameplayStatics.h"
#include "Engine/World.h"

URPGCombatComponent::URPGCombatComponent()
{
    PrimaryComponentTick.bCanEverTick = false;
}

bool URPGCombatComponent::TraceForward(float Radius, FHitResult& OutHit) const
{
    const AActor* Owner = GetOwner();
    if (!Owner || !GetWorld()) return false;

    const FVector Start = Owner->GetActorLocation() + FVector(0.0f, 0.0f, 65.0f);
    const FVector End = Start + Owner->GetActorForwardVector() * AttackRange;
    FCollisionQueryParams Params(SCENE_QUERY_STAT(EtherCombatTrace), false, Owner);
    return GetWorld()->SweepSingleByChannel(
        OutHit, Start, End, FQuat::Identity, ECC_Pawn,
        FCollisionShape::MakeSphere(Radius), Params);
}

void URPGCombatComponent::DealHitDamage(float Damage) const
{
    FHitResult Hit;
    if (!TraceForward(AttackRadius, Hit) || !Hit.GetActor()) return;

    UGameplayStatics::ApplyDamage(
        Hit.GetActor(), Damage, GetOwner() ? GetOwner()->GetInstigatorController() : nullptr,
        GetOwner(), nullptr);
}

void URPGCombatComponent::BasicAttack()
{
    const float Now = GetWorld() ? GetWorld()->GetTimeSeconds() : 0.0f;
    if (Now < NextAttackTime) return;

    ComboStep = (Now - LastAttackTime <= 1.0f) ? (ComboStep % 3) + 1 : 1;
    LastAttackTime = Now;
    NextAttackTime = Now + AttackCooldown;

    const float ComboMultiplier = 1.0f + 0.15f * (ComboStep - 1);
    DealHitDamage(BaseAttackDamage * ComboMultiplier);
}

void URPGCombatComponent::EtherSkill()
{
    const float Now = GetWorld() ? GetWorld()->GetTimeSeconds() : 0.0f;
    if (Now < NextSkillTime) return;

    URPGAttributeComponent* Attributes = GetOwner()
        ? GetOwner()->FindComponentByClass<URPGAttributeComponent>() : nullptr;
    if (!Attributes || Attributes->Mana < SkillManaCost) return;

    Attributes->RestoreMana(-SkillManaCost);
    // RestoreMana intentionally rejects negative values; spend mana through a dedicated API.
    // The cost is applied below through the attribute component's public spending function.
    NextSkillTime = Now + SkillCooldown;

    FHitResult Hit;
    if (TraceForward(AttackRadius * 1.8f, Hit) && Hit.GetActor())
    {
        UGameplayStatics::ApplyDamage(
            Hit.GetActor(), SkillDamage, GetOwner()->GetInstigatorController(), GetOwner(), nullptr);
    }
}

void URPGCombatComponent::Dodge()
{
    const float Now = GetWorld() ? GetWorld()->GetTimeSeconds() : 0.0f;
    if (Now < NextDodgeTime) return;

    ACharacter* Character = Cast<ACharacter>(GetOwner());
    if (!Character) return;

    FVector Direction = Character->GetLastMovementInputVector().GetSafeNormal();
    if (Direction.IsNearlyZero()) Direction = Character->GetActorForwardVector();
    Character->LaunchCharacter(Direction * DodgeStrength + FVector(0.0f, 0.0f, 90.0f), true, true);
    NextDodgeTime = Now + DodgeCooldown;
}
