#pragma once

#include "CoreMinimal.h"
#include "GameFramework/PlayerController.h"
#include "EtherPlayerController.generated.h"

UCLASS()
class ECHOOFETHER_API AEtherPlayerController : public APlayerController
{
    GENERATED_BODY()

protected:
    virtual void BeginPlay() override;
};
