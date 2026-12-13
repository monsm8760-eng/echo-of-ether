#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "EtherQuestGiver.generated.h"

class USphereComponent;
class AEtherPlayerCharacter;

UCLASS()
class ECHOOFETHER_API AEtherQuestGiver : public AActor
{
    GENERATED_BODY()

public:
    AEtherQuestGiver();
    virtual void OnConstruction(const FTransform& Transform) override;

    UFUNCTION(BlueprintCallable, Category="RPG|Interaction")
    bool Interact(AEtherPlayerCharacter* Player);

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Components")
    TObjectPtr<USphereComponent> InteractionArea;

    UPROPERTY(EditAnywhere, BlueprintReadOnly, Category="NPC")
    FText NPCDisplayName = FText::FromString(TEXT("Хранитель Эфира"));

    UPROPERTY(EditAnywhere, BlueprintReadOnly, Category="NPC|Quest")
    bool bOffersEtherSlimeHunt = true;

    UPROPERTY(EditAnywhere, BlueprintReadOnly, Category="NPC|Interaction", meta=(ClampMin="50.0"))
    float InteractionRadius = 240.0f;

    UFUNCTION(BlueprintImplementableEvent, Category="NPC|Interaction")
    void OnPlayerInteracted(AEtherPlayerCharacter* Player);
};
