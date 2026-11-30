$word = $null
try {
    Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Office\16.0\Word\Resiliency\DocumentRecovery' -Name * -ErrorAction SilentlyContinue
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = 0

    $docxPath = (Resolve-Path "document/College_Bus_Tracker_PBL_Report.docx").Path
    $pdfPath = (Resolve-Path "document").Path + "\College_Bus_Tracker_PBL_Report.pdf"

    Write-Host "Opening $docxPath..."
    $doc = $word.Documents.Open($docxPath, $false, $true, $false)
    $pages = $doc.ComputeStatistics(2)
    Write-Host "Opened! Total Pages: $pages"
    
    Write-Host "Exporting to $pdfPath..."
    $doc.SaveAs([ref]$pdfPath, [ref]17)
    Write-Host "SUCCESS: Exported PDF!"
    $doc.Close([ref]0)
} catch {
    Write-Host "ERROR: $($_.Exception.Message)"
} finally {
    if ($word) {
        $word.Quit([ref]0)
        [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
    }
}
