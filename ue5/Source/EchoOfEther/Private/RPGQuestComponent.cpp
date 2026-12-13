#include "RPGQuestComponent.h"
#include "RPGAttributeComponent.h"

const FName URPGQuestComponent::EtherSlimeTag(TEXT("EtherSlime"));

URPGQuestComponent::URPGQuestComponent()
{
    PrimaryComponentTick.bCanEverTick = false;
}

void URPGQuestComponent::AcceptEtherSlimeHunt()
{
    if (bSlimeHuntCompleted) return;
    bSlimeHuntAccepted = true;
    OnQuestUpdated.Broadcast();
}

void URPGQuestComponent::RegisterEnemyDefeated(FName EnemyType)
{
    if (!IsQuestActive() || EnemyType != EtherSlimeTag) return;

    SlimesDefeated = FMath::Clamp(SlimesDefeated + 1, 0, SlimesRequired);
    if (SlimesDefeated >= SlimesRequired)
    {
        bSlimeHuntCompleted = true;
        bSlimeHuntAccepted = false;
        if (URPGAttributeComponent* Attributes = GetOwner()
            ? GetOwner()->FindComponentByClass<URPGAttributeComponent>() : nullptr)
        {
            Attributes->AddExperience(100);
        }
    }
    OnQuestUpdated.Broadcast();
}

void URPGQuestComponent::RestoreQuestState(bool bAccepted, bool bCompleted, int32 Progress)
{
    bSlimeHuntCompleted = bCompleted;
    bSlimeHuntAccepted = bAccepted && !bCompleted;
    SlimesDefeated = FMath::Clamp(Progress, 0, SlimesRequired);
    if (SlimesDefeated >= SlimesRequired)
    {
        bSlimeHuntCompleted = true;
        bSlimeHuntAccepted = false;
    }
    OnQuestUpdated.Broadcast();
}
