
export enum MenuItems {
  SIMULATION = 'simulation',
  MENU_ITEM_3 = 'menuItem3',
}

export interface MenuItemI {
  id: MenuItems;
  label: string;
  icon: string;
}

export const menu: MenuItemI[] = [
  {
    id: MenuItems.SIMULATION,
    label: 'Simulation',
    icon: 'simulationIcon',
  },
  {
    id: MenuItems.MENU_ITEM_3,
    label: 'Menu Item 3',
    icon: 'menuItem3Icon',
  },
]