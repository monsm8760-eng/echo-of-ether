#pragma once

#include "CoreMinimal.h"
#include "Blueprint/UserWidget.h"
#include "MobileCombatHUD.generated.h"

class UButton;

UCLASS()
class ECHOOFETHER_API UMobileCombatHUD : public UUserWidget
{
    GENERATED_BODY()

protected:
    virtual void NativeConstruct() override;

private:
    UFUNCTION()
    void OnAttackPressed();

    UFUNCTION()
    void OnSkillPressed();

    UFUNCTION()
    void OnDodgePressed();

    UButton* MakeActionButton(const FText& Label, const FVector2D& Position, const FVector2D& Size);
};
