#include "MobileCombatHUD.h"
#include "EtherPlayerCharacter.h"
#include "RPGQuestComponent.h"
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

    QuestStatusText = WidgetTree->ConstructWidget<UTextBlock>(UTextBlock::StaticClass(), TEXT("QuestStatus"));
    QuestStatusText->SetColorAndOpacity(FSlateColor(FLinearColor(0.92f, 0.96f, 1.0f, 1.0f)));
    QuestStatusText->SetShadowOffset(FVector2D(1.0f, 1.0f));
    if (UCanvasPanelSlot* QuestSlot = Root->AddChildToCanvas(QuestStatusText))
    {
        QuestSlot->SetAnchors(FAnchors(0.0f, 0.0f, 0.0f, 0.0f));
        QuestSlot->SetPosition(FVector2D(28.0f, 28.0f));
        QuestSlot->SetSize(FVector2D(420.0f, 90.0f));
    }

    if (AEtherPlayerCharacter* Player = Cast<AEtherPlayerCharacter>(GetOwningPlayerPawn()))
    {
        if (Player->QuestLog)
            Player->QuestLog->OnQuestUpdated.AddDynamic(this, &UMobileCombatHUD::RefreshQuestStatus);
    }
    RefreshQuestStatus();

    UButton* Attack = MakeActionButton(FText::FromString(TEXT("АТАКА")), FVector2D(-104.0f, -104.0f), FVector2D(92.0f, 76.0f));
    UButton* Skill = MakeActionButton(FText::FromString(TEXT("НАВЫК")), FVector2D(-208.0f, -84.0f), FVector2D(88.0f, 68.0f));
    UButton* Dodge = MakeActionButton(FText::FromString(TEXT("УКЛОН")), FVector2D(-112.0f, -194.0f), FVector2D(88.0f, 68.0f));
    UButton* Quest = MakeActionButton(FText::FromString(TEXT("ЗАДАНИЕ")), FVector2D(-250.0f, -36.0f), FVector2D(128.0f, 58.0f));

    if (Attack) Attack->OnClicked.AddDynamic(this, &UMobileCombatHUD::OnAttackPressed);
    if (Skill) Skill->OnClicked.AddDynamic(this, &UMobileCombatHUD::OnSkillPressed);
    if (Dodge) Dodge->OnClicked.AddDynamic(this, &UMobileCombatHUD::OnDodgePressed);
    if (Quest) Quest->OnClicked.AddDynamic(this, &UMobileCombatHUD::OnQuestPressed);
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

void UMobileCombatHUD::RefreshQuestStatus()
{
    if (!QuestStatusText) return;

    const AEtherPlayerCharacter* Player = Cast<AEtherPlayerCharacter>(GetOwningPlayerPawn());
    if (!Player || !Player->QuestLog)
    {
        QuestStatusText->SetText(FText::FromString(TEXT("Эфир • Путешествие начинается")));
        return;
    }

    const URPGQuestComponent* Quest = Player->QuestLog;
    if (Quest->IsQuestCompleted())
    {
        QuestStatusText->SetText(FText::FromString(TEXT("Задание выполнено: Охота на эфирных слизней")));
    }
    else if (Quest->IsQuestActive())
    {
        const FText Progress = FText::Format(
            NSLOCTEXT("EchoOfEther", "SlimeHuntProgress", "Охота на эфирных слизней  {0}/{1}"),
            FText::AsNumber(Quest->GetSlimeHuntProgress()),
            FText::AsNumber(Quest->SlimesRequired));
        QuestStatusText->SetText(Progress);
    }
    else
    {
        QuestStatusText->SetText(FText::FromString(TEXT("Нажмите «ЗАДАНИЕ», чтобы принять охоту на слизней")));
    }
}

void UMobileCombatHUD::OnQuestPressed()
{
    if (AEtherPlayerCharacter* Player = Cast<AEtherPlayerCharacter>(GetOwningPlayerPawn()))
    {
        if (Player->QuestLog && !Player->QuestLog->IsQuestActive() &&
            !Player->QuestLog->IsQuestCompleted())
        {
            Player->QuestLog->AcceptEtherSlimeHunt();
            Player->SaveProgress();
        }
    }
}
