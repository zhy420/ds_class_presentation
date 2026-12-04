param(
    [string]$ModulesDir = "d:\数据结构课堂展示\ds-course-portal\modules",
    [int]$Width = 1600,
    [int]$Height = 900,
    [switch]$Force
)

$ErrorActionPreference = "Stop"
$absModules = (Resolve-Path $ModulesDir).Path
$results = @{}

$ppt = $null
try {
    $dirs = Get-ChildItem -Path $absModules -Directory | Sort-Object Name
    foreach ($dir in $dirs) {
        $slug = $dir.Name
        $slidesDir = Join-Path $dir.FullName "slides"
        if (-not (Test-Path $slidesDir)) { continue }
        $pptxFile = Get-ChildItem -Path $slidesDir -Filter "*.ppt*" -File | Select-Object -First 1
        if (-not $pptxFile) { continue }

        $pagesDir = Join-Path $slidesDir "pages"
        $existing = @()
        if (Test-Path $pagesDir) {
            $existing = Get-ChildItem -Path $pagesDir -Filter "slide-*.jpg" -File | Sort-Object Name
        }

        if ((-not $Force) -and ($existing.Count -gt 0)) {
            Write-Output "[SKIP] $slug ($($existing.Count) pages already exported)"
            $results[$slug] = @{
                pptxName = $pptxFile.Name
                count    = $existing.Count
            }
            continue
        }

        if ($ppt -eq $null) {
            $ppt = New-Object -ComObject PowerPoint.Application
            $ppt.DisplayAlerts = 1
        }

        New-Item -ItemType Directory -Force -Path $pagesDir | Out-Null
        $pres = $null
        try {
            $pres = $ppt.Presentations.Open($pptxFile.FullName, -1, 0, 0)
            $count = $pres.Slides.Count
            for ($i = 1; $i -le $count; $i++) {
                $num = $i.ToString("D2")
                $outFile = Join-Path $pagesDir "slide-$num.jpg"
                $pres.Slides.Item($i).Export($outFile, "JPG", $Width, $Height)
            }
            Write-Output "[OK]   $slug -> $count slides ($($pptxFile.Name))"
            $results[$slug] = @{
                pptxName = $pptxFile.Name
                count    = $count
            }
        } finally {
            if ($pres -ne $null) {
                $pres.Close()
                [System.Runtime.Interopservices.Marshal]::ReleaseComObject($pres) | Out-Null
            }
        }
    }
} finally {
    if ($ppt -ne $null) {
        $ppt.Quit()
        [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null
    }
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}

$manifestPath = Join-Path (Split-Path $absModules -Parent) "scripts\slides-manifest.json"
$results | ConvertTo-Json -Depth 4 | Set-Content -Path $manifestPath -Encoding UTF8
Write-Output "MANIFEST_WRITTEN=$manifestPath"
