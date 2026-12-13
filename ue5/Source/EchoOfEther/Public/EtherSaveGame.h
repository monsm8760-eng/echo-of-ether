#pragma once

#include "CoreMinimal.h"
#include "GameFramework/SaveGame.h"
#include "EtherSaveGame.generated.h"

UCLASS()
class ECHOOFETHER_API UEtherSaveGame : public USaveGame
{
    GENERATED_BODY()

public:
    UPROPERTY()
    FVector PlayerLocation = FVector::ZeroVector;

    UPROPERTY()
    FRotator PlayerRotation = FRotator::ZeroRotator;

    UPROPERTY()
    int32 PlayerLevel = 1;

    UPROPERTY()
    int32 PlayerExperience = 0;

    UPROPERTY()
    float PlayerHealth = 100.0f;

    UPROPERTY()
    float PlayerMaxHealth = 100.0f;

    UPROPERTY()
    float PlayerMana = 100.0f;

    UPROPERTY()
    float PlayerMaxMana = 100.0f;

    UPROPERTY()
    bool bSlimeHuntAccepted = false;

    UPROPERTY()
    bool bSlimeHuntCompleted = false;

    UPROPERTY()
    int32 SlimesDefeated = 0;
};
