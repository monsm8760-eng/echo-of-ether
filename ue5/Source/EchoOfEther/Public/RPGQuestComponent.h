#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "RPGQuestComponent.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE(FOnQuestUpdated);

UCLASS(ClassGroup=(RPG), meta=(BlueprintSpawnableComponent))
class ECHOOFETHER_API URPGQuestComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    URPGQuestComponent();

    UFUNCTION(BlueprintCallable, Category="RPG|Quest")
    void AcceptEtherSlimeHunt();

    UFUNCTION(BlueprintCallable, Category="RPG|Quest")
    void RegisterEnemyDefeated(FName EnemyType);

    UFUNCTION(BlueprintPure, Category="RPG|Quest")
    bool IsQuestActive() const { return bSlimeHuntAccepted && !bSlimeHuntCompleted; }

    UFUNCTION(BlueprintPure, Category="RPG|Quest")
    bool IsQuestCompleted() const { return bSlimeHuntCompleted; }

    UFUNCTION(BlueprintPure, Category="RPG|Quest")
    int32 GetSlimeHuntProgress() const { return SlimesDefeated; }

    UPROPERTY(BlueprintAssignable, Category="RPG|Quest")
    FOnQuestUpdated OnQuestUpdated;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="RPG|Quest")
    int32 SlimesRequired = 5;

    UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Category="RPG|Quest")
    int32 SlimesDefeated = 0;

    UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Category="RPG|Quest")
    bool bSlimeHuntAccepted = false;

    UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Category="RPG|Quest")
    bool bSlimeHuntCompleted = false;

    UFUNCTION(BlueprintCallable, Category="RPG|Quest|Save")
    void RestoreQuestState(bool bAccepted, bool bCompleted, int32 Progress);

private:
    static const FName EtherSlimeTag;
};
