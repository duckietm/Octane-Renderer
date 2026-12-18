import { isWebUrl } from './ExternalUrls';
import { LegacyExternalInterface } from './LegacyExternalInterface';
import { OctaneLogger } from './OctaneLogger';

export class HabboWebTools
{
    public static ADVERTISEMENT: string = 'advertisement';
    public static OPENLINK: string = 'openlink';
    public static OPENROOM: string = 'openroom';

    public static logEventLog(data: string): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('logEventLog', data);
            }
        }

        catch (e)
        {
            OctaneLogger.log('External interface not working, failed to log event log.');
        }
    }

    public static openPage(pageUrl: string): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('openPage', pageUrl);
            }
            else
            {
                OctaneLogger.log('External interface not available, openPage failed.');
            }
        }

        catch (e)
        {
            OctaneLogger.log('Failed to open web page', pageUrl);
        }
    }

    private static _confirmExternalUrl: ((url: string, open: () => void) => void) | null = null;

    /** Set by the client: asks the user before a link someone else chose is opened. */
    public static setExternalUrlConfirm(handler: (url: string, open: () => void) => void): void
    {
        HabboWebTools._confirmExternalUrl = handler;
    }

    public static openWebPage(pageUrl: string): void
    {
        if(!isWebUrl(pageUrl)) return;

        // No opener: the page can't navigate or script the client's tab.
        window.open(pageUrl, '_blank', 'noopener,noreferrer');
    }

    /** A link another user chose (billboards): opened only after the user confirms it. */
    public static openUntrustedWebPage(pageUrl: string): void
    {
        if(!isWebUrl(pageUrl)) return;

        const open = () => HabboWebTools.openWebPage(pageUrl);

        if(HabboWebTools._confirmExternalUrl) HabboWebTools._confirmExternalUrl(pageUrl, open);
        else open();
    }

    public static sendHeartBeat(): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('heartBeat');
            }
        }

        catch (e)
        {
            OctaneLogger.log('Failed to send heartbeat');
        }
    }

    public static openWebPageAndMinimizeClient(pageUrl: string): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                HabboWebTools.openPage(pageUrl);
            }
        }

        catch (e)
        {
            OctaneLogger.log('Failed to open web page', pageUrl);
        }
    }

    public static closeWebPageAndRestoreClient(): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('closeWebPageAndRestoreClient');
            }
        }

        catch (e)
        {
            OctaneLogger.log('Failed to close web page and restore client!');
        }
    }

    public static openHabblet(name: string, param: string = ''): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('openHabblet', name, param);
            }
        }

        catch (e)
        {
            OctaneLogger.log('Failed to open Habblet', name);
        }
    }

    public static closeHabblet(name: string, param: string = ''): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('closeHabblet', name, param);
            }
        }

        catch (e)
        {
            OctaneLogger.log('Failed to close Habblet', name);
        }
    }

    public static send(reasonCode: number, reasonString: string): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('disconnect', reasonCode, reasonString);
            }
        }

        catch (e)
        {
            OctaneLogger.log('Failed to close send ');
        }
    }

    public static showGame(gameUrl: string): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.callGame('showGame', gameUrl);
            }
        }

        catch (e)
        {
            OctaneLogger.log('Failed to open game', e);
        }
    }

    public static hideGame(): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.callGame('hideGame');
            }
        }

        catch (e)
        {
            OctaneLogger.log('Failed to hide game');
        }
    }

    public static open(url: string): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('openExternalLink', escape(url));
            }
            else
            {
                OctaneLogger.log(('External interface not available. Could not request to open: ' + url));
            }
        }

        catch (e)
        {
            OctaneLogger.log(('External interface not working. Could not request to open: ' + url));
        }
    }

    public static roomVisited(roomId: number): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('roomVisited', roomId);
            }
            else
            {
                OctaneLogger.log('External interface not available. Could not store last room visit.');
            }
        }

        catch (e)
        {
            OctaneLogger.log('External interface not working. Could not store last room visit.');
        }
    }

    public static openMinimail(target: string): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('openMinimail', target);
            }
            else
            {
                OctaneLogger.log('External interface not available. Could not open minimail.');
            }
        }

        catch (e)
        {
            OctaneLogger.log('External interface not working. Could not open minimail.');
        }
    }

    public static openNews(): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('openNews');
            }
            else
            {
                OctaneLogger.log('External interface not available. Could not open news.');
            }
        }

        catch (e)
        {
            OctaneLogger.log('External interface not working. Could not open news.');
        }
    }

    public static closeNews(): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('closeNews');
            }
            else
            {
                OctaneLogger.log('External interface not available. Could not close news.');
            }
        }

        catch (e)
        {
            OctaneLogger.log('External interface not working. Could not close news.');
        }
    }

    public static openAvatars(): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('openAvatars');
            }
            else
            {
                OctaneLogger.log('External interface not available. Could not open avatars.');
            }
        }

        catch (e)
        {
            OctaneLogger.log('External interface not working. Could not open avatars.');
        }
    }

    public static openRoomEnterAd(): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('openRoomEnterAd');
            }
            else
            {
                OctaneLogger.log('External interface not available. Could not open roomenterad.');
            }
        }

        catch (e)
        {
            OctaneLogger.log('External interface not working. Could not open roomenterad.');
        }
    }

    public static updateFigure(figure: string): void
    {
        try
        {
            if(LegacyExternalInterface.available)
            {
                LegacyExternalInterface.call('updateFigure', figure);
            }
            else
            {
                OctaneLogger.log('External interface not available. Could not update figure.');
            }
        }

        catch (e)
        {
            OctaneLogger.log('External interface not working. Could not update figure.');
        }
    }
}
