param(
    [Parameter(Mandatory=$true)][string]$PptxPath,
    [Parameter(Mandatory=$true)][string]$OutDir,
    [int]$Width = 1600,
    [int]$Height = 900
)

$ErrorActionPreference = "Stop"
$absPptx = (Resolve-Path $PptxPath).Path
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$absOut = (Resolve-Path $OutDir).Path

$ppt = $null
$pres = $null
try {
    $ppt = New-Object -ComObject PowerPoint.Application
    # ppAlertsNone = 1
    $ppt.DisplayAlerts = 1
    # Open(FileName, ReadOnly=msoTrue(-1), Untitled=msoFalse(0), WithWindow=msoFalse(0))
    $pres = $ppt.Presentations.Open($absPptx, -1, 0, 0)
    $count = $pres.Slides.Count
    Write-Output "SLIDE_COUNT=$count"
    for ($i = 1; $i -le $count; $i++) {
        $num = $i.ToString("D2")
        $outFile = Join-Path $absOut "slide-$num.jpg"
        $pres.Slides.Item($i).Export($outFile, "JPG", $Width, $Height)
    }
    Write-Output "EXPORT_OK=$count"
} finally {
    if ($pres -ne $null) {
        $pres.Close()
        [System.Runtime.Interopservices.Marshal]::ReleaseComObject($pres) | Out-Null
    }
    if ($ppt -ne $null) {
        $ppt.Quit()
        [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null
    }
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}
