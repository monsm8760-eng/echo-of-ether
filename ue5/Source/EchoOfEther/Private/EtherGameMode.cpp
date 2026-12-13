#include "EtherGameMode.h"
#include "EtherPlayerCharacter.h"
#include "EtherPlayerController.h"
#include "GameFramework/PlayerController.h"

AEtherGameMode::AEtherGameMode()
{
    DefaultPawnClass = AEtherPlayerCharacter::StaticClass();
    PlayerControllerClass = AEtherPlayerController::StaticClass();
}
