#include "EtherGameMode.h"
#include "EtherPlayerCharacter.h"
#include "GameFramework/PlayerController.h"

AEtherGameMode::AEtherGameMode()
{
    DefaultPawnClass = AEtherPlayerCharacter::StaticClass();
}
