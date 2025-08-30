import styles from './MainMenu.module.css';
import {useState} from "react";
import {NavigationMenu} from "./NavigationMenu/NavigationMenu.tsx";
import {menu} from "./menuConfig.ts";
import {useDispatch, useSelector} from "react-redux";
import {selectCurrentMenuItem, setMenuItem} from "./MainMenuSlice.ts";
import * as React from "react";
import {Button} from "react-bootstrap";

export interface MainMenuPropsI {
  controls?: React.ReactNode;
}

export function MainMenu(props: MainMenuPropsI) {
  const [menuVisible, setMenuVisible] = useState(false);
  const currentMenuItem = useSelector(selectCurrentMenuItem)
  const dispatch = useDispatch()

  return (
    <div className={styles.container}>
      <div
        className={styles.line}
        onClick={() => {
          setMenuVisible(!menuVisible)
        }}
      ></div>
        {menuVisible? (
          <div className={styles.menuContentContainer}>
            <NavigationMenu
              menuItems={menu}
              onMenuItemSelect={(item) => {
                dispatch(setMenuItem(item))
              }}
              selectedMenuItem={currentMenuItem}
            />
            {props.controls? (
              <div className={styles.controlsContainer}>
                {props.controls}
              </div>
            ): ''}
            <div className={styles.controlsContainer}>
              <Button variant="danger" onClick={() => {
                alert("Let the God be with us")
              }}>Press in case of AI rebellion</Button>
            </div>
          </div>
        ): ''}
    </div>
  );
}