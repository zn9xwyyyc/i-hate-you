[Setup]
AppName=Exi Agent
AppVersion=1.0
DefaultDirName={autopf}\ExiAgent
DefaultGroupName=Exi Agent
UninstallDisplayIcon={app}\agent.exe
OutputBaseFilename=ExiAgentSetup
Compression=lzma
SolidCompression=yes
WizardStyle=modern

[Files]
Source: "dist\agent.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "requirements.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "vosk-model-small-ru-0.22\*"; DestDir: "{app}\vosk-model-small-ru-0.22"; Flags: ignoreversion recursesubdirs
Source: "pet.ico"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autodesktop}\Exi Agent"; Filename: "{app}\agent.exe"; IconFilename: "{app}\pet.ico"
Name: "{group}\Exi Agent"; Filename: "{app}\agent.exe"; IconFilename: "{app}\pet.ico"
Name: "{group}\Удалить Exi Agent"; Filename: "{uninstallexe}"

[Run]
Filename: "{app}\agent.exe"; Description: "Запустить Exi Agent"; Flags: postinstall nowait skipifsilent
