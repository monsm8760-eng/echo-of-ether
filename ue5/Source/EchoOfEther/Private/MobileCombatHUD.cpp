#include "MobileCombatHUD.h"
#include "EtherPlayerCharacter.h"
#include "RPGCombatComponent.h"
#include "Blueprint/WidgetTree.h"
#include "Components/CanvasPanel.h"
#include "Components/CanvasPanelSlot.h"
#include "Components/Button.h"
#include "Components/TextBlock.h"

void UMobileCombatHUD::NativeConstruct()
{
    Super::NativeConstruct();

    if (!WidgetTree) return;
    UCanvasPanel* Root = WidgetTree->ConstructWidget<UCanvasPanel>(UCanvasPanel::StaticClass(), TEXT("HUDRoot"));
    WidgetTree->RootWidget = Root;

    UButton* Attack = MakeActionButton(FText::FromString(TEXT("АТАКА")), FVector2D(-104.0f, -104.0f), FVector2D(92.0f, 76.0f));
    UButton* Skill = MakeActionButton(FText::FromString(TEXT("НАВЫК")), FVector2D(-208.0f, -84.0f), FVector2D(88.0f, 68.0f));
    UButton* Dodge = MakeActionButton(FText::FromString(TEXT("УКЛОН")), FVector2D(-112.0f, -194.0f), FVector2D(88.0f, 68.0f));

    if (Attack) Attack->OnClicked.AddDynamic(this, &UMobileCombatHUD::OnAttackPressed);
    if (Skill) Skill->OnClicked.AddDynamic(this, &UMobileCombatHUD::OnSkillPressed);
    if (Dodge) Dodge->OnClicked.AddDynamic(this, &UMobileCombatHUD::OnDodgePressed);
}

UButton* UMobileCombatHUD::MakeActionButton(const FText& Label, const FVector2D& Position, const FVector2D& Size)
{
    UCanvasPanel* Root = Cast<UCanvasPanel>(WidgetTree ? WidgetTree->RootWidget : nullptr);
    if (!Root) return nullptr;

    UButton* Button = WidgetTree->ConstructWidget<UButton>(UButton::StaticClass());
    UTextBlock* Text = WidgetTree->ConstructWidget<UTextBlock>(UTextBlock::StaticClass());
    Text->SetText(Label);
    Text->SetJustification(ETextJustify::Center);
    Text->SetColorAndOpacity(FSlateColor(FLinearColor::White));
    Button->SetContent(Text);
    Button->SetBackgroundColor(FLinearColor(0.10f, 0.16f, 0.24f, 0.88f));

    UCanvasPanelSlot* Slot = Root->AddChildToCanvas(Button);
    Slot->SetAnchors(FAnchors(1.0f, 1.0f, 1.0f, 1.0f));
    Slot->SetAlignment(FVector2D(1.0f, 1.0f));
    Slot->SetPosition(Position);
    Slot->SetSize(Size);
    return Button;
}

void UMobileCombatHUD::OnAttackPressed()
{
    if (AEtherPlayerCharacter* Player = Cast<AEtherPlayerCharacter>(GetOwningPlayerPawn()))
        if (Player->Combat) Player->Combat->BasicAttack();
}

void UMobileCombatHUD::OnSkillPressed()
{
    if (AEtherPlayerCharacter* Player = Cast<AEtherPlayerCharacter>(GetOwningPlayerPawn()))
        if (Player->Combat) Player->Combat->EtherSkill();
}

void UMobileCombatHUD::OnDodgePressed()
{
    if (AEtherPlayerCharacter* Player = Cast<AEtherPlayerCharacter>(GetOwningPlayerPawn()))
        if (Player->Combat) Player->Combat->Dodge();
}
