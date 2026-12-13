using UnrealBuildTool;

public class EchoOfEther : ModuleRules
{
    public EchoOfEther(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        PublicDependencyModuleNames.AddRange(new string[]
        {
            "Core", "CoreUObject", "Engine", "InputCore", "UMG", "Slate", "SlateCore",
            "AIModule", "NavigationSystem"
        });
    }
}
