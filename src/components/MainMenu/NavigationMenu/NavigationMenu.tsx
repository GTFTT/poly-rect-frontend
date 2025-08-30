import styles from "./NavigationMenu.module.css";
import {Button} from "react-bootstrap";
import {MenuItemI, MenuItems} from "../menuConfig.ts";

interface NavigationMenuPropsI {
  menuItems: MenuItemI[],
  onMenuItemSelect: (menuItemId: MenuItems) => void;
  selectedMenuItem: MenuItems
}

export function NavigationMenu(props: NavigationMenuPropsI) {
  const {
    menuItems,
    onMenuItemSelect,
    selectedMenuItem,
  } = props;

  return (
    <div className={styles.container}>
      <div className={styles.menuContainer}>
        {menuItems.map((item) => (
          <Button
            className={selectedMenuItem === item.id? styles.selectedButton: ''}
            key={item.id}
            variant="dark"
            onClick={() => onMenuItemSelect(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}