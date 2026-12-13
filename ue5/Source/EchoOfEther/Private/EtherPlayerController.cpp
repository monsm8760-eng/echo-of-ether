#include "EtherPlayerController.h"
#include "MobileCombatHUD.h"
#include "Blueprint/UserWidget.h"

void AEtherPlayerController::BeginPlay()
{
    Super::BeginPlay();

    bEnableTouchEvents = true;
    bEnableClickEvents = true;
    bShowMouseCursor = false;

    if (IsLocalController())
    {
        if (UMobileCombatHUD* HUD = CreateWidget<UMobileCombatHUD>(this, UMobileCombatHUD::StaticClass()))
            HUD->AddToViewport(10);
    }
}
