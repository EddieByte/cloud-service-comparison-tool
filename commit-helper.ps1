# commit-helper.ps1

$logFile = "LEARNING_LOG.md"

# Check git status
$status = git status --porcelain

if ($status) {
    Write-Host "Changes detected:" -ForegroundColor Green
    git status -s
    
    $confirm = Read-Host "Do you want to stage, commit, and push these changes? (y/n)"
    if ($confirm -eq 'y') {
        $msg = Read-Host "Enter commit message"
        if (-not $msg) { $msg = "Update" }
        
        git add .
        git commit -m "$msg"
        git push
        Write-Host "Changes pushed successfully!" -ForegroundColor Green
    } else {
        Write-Host "Operation cancelled." -ForegroundColor Yellow
    }
} else {
    Write-Host "No code changes detected." -ForegroundColor Yellow
    $confirm = Read-Host "Do you want to add an entry to your Learning Log? (y/n)"
    
    if ($confirm -eq 'y') {
        $entry = Read-Host "What did you learn or work on today?"
        if ($entry) {
            $date = Get-Date -Format "yyyy-MM-dd"
            $line = "| $date | $entry |"
            Add-Content -Path $logFile -Value $line
            Write-Host "Added entry to $logFile" -ForegroundColor Cyan
            
            # Commit the log update
            git add $logFile
            git commit -m "Update Learning Log: $date"
            git push
            Write-Host "Learning Log updated and pushed!" -ForegroundColor Green
        } else {
            Write-Host "Empty entry, skipping." -ForegroundColor Red
        }
    } else {
        Write-Host "Okay, maybe next time!" -ForegroundColor Cyan
    }
}

Read-Host "Press Enter to exit..."
