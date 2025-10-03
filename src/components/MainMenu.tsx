import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material'
import FolderIcon from '@mui/icons-material/Folder'
import SettingsIcon from '@mui/icons-material/Settings'
import HistoryIcon from '@mui/icons-material/History'

interface MainMenuProps {
    open: boolean
    onClose: () => void
}

const MENU_ITEMS = [
    { text: 'Collections', icon: <FolderIcon /> },
    { text: 'Environments', icon: <SettingsIcon /> },
    { text: 'History', icon: <HistoryIcon /> },
]

const MainMenu = ({ open, onClose }: MainMenuProps) => {
    return (
        <Drawer anchor="left" open={open} onClose={onClose}>
            <List sx={{ width: 250 }}>
                {MENU_ITEMS.map((item) => (
                    <ListItem key={item.text} disablePadding>
                        <ListItemButton>
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.text} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </Drawer>
    )
}

export default MainMenu
