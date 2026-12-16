export class OctaneEventType
{
    public static readonly CONFIG_LOADED = 'CONFIG_LOADED';
    public static readonly CONFIG_FAILED = 'CONFIG_FAILED';
    public static readonly LOCALIZATION_LOADED = 'LOCALIZATION_LOADED';
    public static readonly LOCALIZATION_FAILED = 'LOCALIZATION_FAILED';
    public static readonly SOCKET_OPENED = 'SOCKET_OPENED';
    public static readonly SOCKET_CLOSED = 'SOCKET_CLOSED';
    public static readonly SOCKET_ERROR = 'SOCKET_ERROR';
    public static readonly SOCKET_CONNECTED = 'SOCKET_CONNECTED';
    public static readonly SOCKET_RECONNECTING = 'SOCKET_RECONNECTING';
    public static readonly SOCKET_RECONNECTED = 'SOCKET_RECONNECTED';
    public static readonly SOCKET_RECONNECT_FAILED = 'SOCKET_RECONNECT_FAILED';
    public static readonly SOCKET_REAUTHENTICATED = 'SOCKET_REAUTHENTICATED';
    public static readonly CONNECTION_STATE_CHANGED = 'CONNECTION_STATE_CHANGED';
    public static readonly AVATAR_ASSET_DOWNLOADED = 'AVATAR_ASSET_DOWNLOADED';
    public static readonly AVATAR_ASSET_LOADED = 'AVATAR_ASSET_LOADED';
    public static readonly AVATAR_EFFECT_DOWNLOADED = 'AVATAR_EFFECT_DOWNLOADED';
    public static readonly AVATAR_EFFECT_LOADED = 'AVATAR_EFFECT_LOADED';
    public static readonly FURNITURE_DATA_LOADED = 'FURNITURE_DATA_LOADED';
    /** The furniture data was loaded again while the client runs (a furnidata reload hint from the server). */
    public static readonly FURNITURE_DATA_RELOADED = 'FURNITURE_DATA_RELOADED';
    public static readonly SESSION_DATA_UPDATED = 'SESSION_DATA_UPDATED';
    public static readonly ROOM_SESSION_UPDATED = 'ROOM_SESSION_UPDATED';
    public static readonly IGNORED_USERS_UPDATED = 'IGNORED_USERS_UPDATED';
    public static readonly BLOCKED_USERS_UPDATED = 'BLOCKED_USERS_UPDATED';
    public static readonly GROUP_BADGES_UPDATED = 'GROUP_BADGES_UPDATED';
    public static readonly ROOM_USER_LIST_UPDATED = 'ROOM_USER_LIST_UPDATED';
    public static readonly SOUND_VOLUMES_UPDATED = 'SOUND_VOLUMES_UPDATED';
    public static readonly USER_PERMISSIONS_UPDATED = 'USER_PERMISSIONS_UPDATED';
}
