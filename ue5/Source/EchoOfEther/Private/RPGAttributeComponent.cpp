#include "RPGAttributeComponent.h"

URPGAttributeComponent::URPGAttributeComponent()
{
    PrimaryComponentTick.bCanEverTick = false;
}

float URPGAttributeComponent::ApplyDamage(float Amount)
{
    if (Amount <= 0.0f || Health <= 0.0f) return 0.0f;
    const float Previous = Health;
    Health = FMath::Clamp(Health - Amount, 0.0f, MaxHealth);
    OnAttributesChanged.Broadcast();
    return Previous - Health;
}

float URPGAttributeComponent::RestoreHealth(float Amount)
{
    if (Amount <= 0.0f || Health <= 0.0f) return 0.0f;
    const float Previous = Health;
    Health = FMath::Clamp(Health + Amount, 0.0f, MaxHealth);
    OnAttributesChanged.Broadcast();
    return Health - Previous;
}

float URPGAttributeComponent::RestoreMana(float Amount)
{
    if (Amount <= 0.0f) return 0.0f;
    const float Previous = Mana;
    Mana = FMath::Clamp(Mana + Amount, 0.0f, MaxMana);
    OnAttributesChanged.Broadcast();
    return Mana - Previous;
}

bool URPGAttributeComponent::SpendMana(float Amount)
{
    if (Amount <= 0.0f || Mana < Amount) return false;
    Mana -= Amount;
    OnAttributesChanged.Broadcast();
    return true;
}

int32 URPGAttributeComponent::ExperienceToNextLevel() const
{
    return 100 + (Level - 1) * 50;
}

void URPGAttributeComponent::AddExperience(int32 Amount)
{
    if (Amount <= 0) return;
    Experience += Amount;
    while (Experience >= ExperienceToNextLevel())
    {
        Experience -= ExperienceToNextLevel();
        ++Level;
        MaxHealth += 10.0f;
        MaxMana += 5.0f;
        Health = MaxHealth;
        Mana = MaxMana;
    }
    OnAttributesChanged.Broadcast();
}
