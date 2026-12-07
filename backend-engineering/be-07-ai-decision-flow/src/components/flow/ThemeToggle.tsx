import {Moon, Sun} from 'lucide-react'
import {Button} from '@/components/ui/button'
import type {Theme} from '@/lib/theme'

export function ThemeToggle({theme, onToggle}: {theme: Theme; onToggle: () => void}) {
    const next = theme === 'dark' ? 'light' : 'dark'
    return (
        <Button size="icon-sm" variant="outline" aria-label={`Switch to ${next} mode`} onClick={onToggle}>
            {theme === 'dark' ? <Sun/> : <Moon/>}
        </Button>
    )
}
