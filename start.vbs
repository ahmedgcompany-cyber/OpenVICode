Set ws = CreateObject("Wscript.Shell")
ws.Run "powershell.exe -WindowStyle Hidden -ExecutionPolicy Bypass -File """ & CreateObject("Scripting.FileSystemObject").GetAbsolutePathName(".") & "\start.ps1""", 0, False
