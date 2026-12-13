#pragma once

#include "CoreMinimal.h"
#include "GameFramework/SaveGame.h"
#include "EtherSaveGame.generated.h"

UCLASS()
class ECHOOFETHER_API UEtherSaveGame : public USaveGame
{
    GENERATED_BODY()

public:
    UPROPERTY(SaveGame)
    FVector PlayerLocation = FVector::ZeroVector;

    UPROPERTY(SaveGame)
    FRotator PlayerRotation = FRotator::ZeroRotator;

    UPROPERTY(SaveGame)
    int32 PlayerLevel = 1;

    UPROPERTY(SaveGame)
    int32 PlayerExperience = 0;

    UPROPERTY(SaveGame)
    float PlayerHealth = 100.0f;

    UPROPERTY(SaveGame)
    float PlayerMaxHealth = 100.0f;

    UPROPERTY(SaveGame)
    float PlayerMana = 100.0f;

    UPROPERTY(SaveGame)
    float PlayerMaxMana = 100.0f;

    UPROPERTY(SaveGame)
    bool bSlimeHuntAccepted = false;

    UPROPERTY(SaveGame)
    bool bSlimeHuntCompleted = false;

    UPROPERTY(SaveGame)
    int32 SlimesDefeated = 0;
};
