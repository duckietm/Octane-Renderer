import { IRoomObjectSprite } from '@octane/api';

export interface IAvatarAddition
{
    dispose(): void;
    update(sprite: IRoomObjectSprite | null, scale: number): void;
    animate(sprite: IRoomObjectSprite | null): boolean;
    id: number;
}
