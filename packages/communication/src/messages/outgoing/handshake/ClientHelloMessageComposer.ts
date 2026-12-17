import { ClientDeviceCategoryEnum, ClientPlatformEnum, IMessageComposer } from '@octane/api';
import { OctaneVersion } from '@octane/utils';

export class ClientHelloMessageComposer implements IMessageComposer<ConstructorParameters<typeof ClientHelloMessageComposer>>
{
    private _data: ConstructorParameters<typeof ClientHelloMessageComposer>;

    constructor(releaseVersion: string | null, type: string | null, platform: number | null, category: number | null)
    {
        this._data = [`NITRO-${OctaneVersion.RENDERER_VERSION.replaceAll('.', '-')}`, 'HTML5', ClientPlatformEnum.HTML5, ClientDeviceCategoryEnum.BROWSER];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
