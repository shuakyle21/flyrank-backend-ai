import {useState} from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'flow-theme'

// The inline script in index.html already applied the stored choice before first paint.
export function useTheme(): [Theme, () => void] {
    const [theme, setTheme] = useState<Theme>(() =>
        document.documentElement.classList.contains('dark') ? 'dark' : 'light',
    )

    function toggle() {
        const next: Theme = theme === 'dark' ? 'light' : 'dark'
        document.documentElement.classList.toggle('dark', next === 'dark')
        try {
            localStorage.setItem(KEY, next)
        } catch {
            // storage blocked: the choice lasts for this page only
        }
        setTheme(next)
    }

    return [theme, toggle]
}
