### Description
This project is needed to test it if it is possible to fill a polygon with rectangles in the most efficient way possible.

### Rotation
Later in the future, I plan to add rotation so we can fill the polygon with rotated rectangles as well.

### Swarm intelligence
Later in the future, I may add swarm intelligence to find the best solution or to group rectangles in the way I want.

### How to ensure that entities will stay within the polygon
1. Collision detection: No algorithms available yet.
2. Ray-casting algorithm: If entity touches border, ray casting will detect that. Someone may slip, not reliable.
3. Point in polygon detection: We take points and check if they are inside the polygon.
4. Gravity: Entity slide on a shape , but when they outside poligony they will fall down and will be eliminated.
5. Bounding box: Entity will be eliminated when it will be outside bounding box of polygon. Will not work, because bounding box is bigger than the shape of a line.
6. Net: Shape will be a net of point, while entity includes at least one point of the net, it will stay inside the polygon.
7. Raycasting robot: We can make raycasting directed down, if an entity is outside polygon or intersects an obstacle, we will detect distance to the bottom. Otherwise, we are on the surface.

Conclusion: For now I will use the simplest solution - point in polygon.