#include "EtherQuestGiver.h"
#include "EtherPlayerCharacter.h"
#include "RPGQuestComponent.h"
#include "Components/SphereComponent.h"

AEtherQuestGiver::AEtherQuestGiver()
{
    PrimaryActorTick.bCanEverTick = false;

    InteractionArea = CreateDefaultSubobject<USphereComponent>(TEXT("InteractionArea"));
    SetRootComponent(InteractionArea);
    InteractionArea->InitSphereRadius(InteractionRadius);
    InteractionArea->SetCollisionEnabled(ECollisionEnabled::QueryOnly);
    InteractionArea->SetCollisionObjectType(ECC_WorldDynamic);
    InteractionArea->SetCollisionResponseToAllChannels(ECR_Ignore);
    InteractionArea->SetCollisionResponseToChannel(ECC_Pawn, ECR_Overlap);
}

void AEtherQuestGiver::OnConstruction(const FTransform& Transform)
{
    Super::OnConstruction(Transform);
    if (InteractionArea) InteractionArea->SetSphereRadius(InteractionRadius);
}

bool AEtherQuestGiver::Interact(AEtherPlayerCharacter* Player)
{
    if (!IsValid(Player)) return false;

    bool bHandled = false;
    if (bOffersEtherSlimeHunt && Player->QuestLog &&
        !Player->QuestLog->IsQuestActive() && !Player->QuestLog->IsQuestCompleted())
    {
        Player->QuestLog->AcceptEtherSlimeHunt();
        Player->SaveProgress();
        bHandled = true;
    }

    OnPlayerInteracted(Player);
    return bHandled;
}
