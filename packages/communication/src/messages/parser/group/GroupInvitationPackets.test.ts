import { IBinaryWriter } from '@octane/api';
import { BinaryReader, BinaryWriter } from '@octane/utils';
import { describe, expect, it } from 'vitest';
import { EvaWireDataWrapper } from '../../../codec/evawire/EvaWireDataWrapper';
import { OctaneMessages } from '../../../OctaneMessages';
import { GroupInvitationActionResultEvent } from '../../incoming/group/GroupInvitationActionResultEvent';
import { GroupInvitationChangedEvent } from '../../incoming/group/GroupInvitationChangedEvent';
import { GroupInvitationCountEvent } from '../../incoming/group/GroupInvitationCountEvent';
import { GroupInvitationSentEvent } from '../../incoming/group/GroupInvitationSentEvent';
import { GroupInvitationSettingsEvent } from '../../incoming/group/GroupInvitationSettingsEvent';
import { GroupListResultEvent } from '../../incoming/group/GroupListResultEvent';
import { IncomingHeader } from '../../incoming/IncomingHeader';
import { CancelGroupInvitationComposer } from '../../outgoing/group/CancelGroupInvitationComposer';
import { GetGroupInvitationSettingsComposer } from '../../outgoing/group/GetGroupInvitationSettingsComposer';
import { GetGroupListComposer } from '../../outgoing/group/GetGroupListComposer';
import { InviteFriendToGroupComposer } from '../../outgoing/group/InviteFriendToGroupComposer';
import { InviteRoomUserToGroupComposer } from '../../outgoing/group/InviteRoomUserToGroupComposer';
import { RejectAllGroupInvitationsComposer } from '../../outgoing/group/RejectAllGroupInvitationsComposer';
import { RespondGroupInvitationComposer } from '../../outgoing/group/RespondGroupInvitationComposer';
import { SaveGroupInvitationSettingsComposer } from '../../outgoing/group/SaveGroupInvitationSettingsComposer';
import { OutgoingHeader } from '../../outgoing/OutgoingHeader';
import { GroupInvitationActionResultParser } from './GroupInvitationActionResultParser';
import { GroupInvitationChangedParser } from './GroupInvitationChangedParser';
import { GroupInvitationCountParser } from './GroupInvitationCountParser';
import { GroupInvitationAction, GroupInvitationAnswer, GroupListType } from './GroupInvitationData';
import { GroupInvitationSentParser } from './GroupInvitationSentParser';
import { GroupInvitationSettingsMode, GroupInvitationSettingsParser } from './GroupInvitationSettingsParser';
import { GroupMembersParser } from './GroupMembersParser';
import { GroupRank } from './utils/GroupMemberParser';
import { GroupListResultParser } from './GroupListResultParser';

const wrapperOf = (body: IBinaryWriter) => new EvaWireDataWrapper(1, new BinaryReader(body.getBuffer() ?? new ArrayBuffer(0)));

const writeSummary = (writer: IBinaryWriter, groupId: number, name: string): IBinaryWriter =>
    writer.writeInt(groupId).writeString(name).writeString('About ' + name).writeString('b0503Xs09114s05013').writeInt(12).writeInt(1).writeInt(300);

const summaryOf = (groupId: number, name: string) => ({
    groupId,
    name,
    description: 'About ' + name,
    badgeCode: 'b0503Xs09114s05013',
    memberCount: 12,
    role: 1,
    homeRoomId: 300
});

describe('GroupInvitationChangedParser', () =>
{
    it('reads an added invitation with its room, group and inviter', () =>
    {
        const writer = new BinaryWriter().writeInt(0).writeInt(81).writeInt(7).writeInt(3).writeInt(55);

        writeSummary(writer, 7, 'Builders').writeInt(0).writeString('');

        const parser = new GroupInvitationChangedParser();
        const wrapper = wrapperOf(writer);

        expect(parser.parse(wrapper)).toBe(true);
        expect(parser.added).toBe(true);
        expect(parser.invitationId).toBe(81);
        expect(parser.groupId).toBe(7);
        expect(parser.pendingCount).toBe(3);
        expect(parser.roomId).toBe(55);
        expect(parser.group).toEqual(summaryOf(7, 'Builders'));
        expect(parser.inviterId).toBe(0);
        expect(parser.inviterName).toBe('');
        expect(wrapper.bytesAvailable).toBe(false);
    });

    it('reads only the head of a removed invitation', () =>
    {
        const parser = new GroupInvitationChangedParser();
        const wrapper = wrapperOf(new BinaryWriter().writeInt(1).writeInt(81).writeInt(7).writeInt(2));

        expect(parser.parse(wrapper)).toBe(true);
        expect(parser.added).toBe(false);
        expect(parser.changeType).toBe(1);
        expect(parser.group).toBeNull();
        expect(parser.pendingCount).toBe(2);
        expect(wrapper.bytesAvailable).toBe(false);
    });

    it('forgets the previous invitation on flush', () =>
    {
        const parser = new GroupInvitationChangedParser();
        const writer = new BinaryWriter().writeInt(0).writeInt(81).writeInt(7).writeInt(3).writeInt(55);

        writeSummary(writer, 7, 'Builders').writeInt(9).writeString('Ann');
        parser.parse(wrapperOf(writer));
        parser.flush();

        expect(parser.group).toBeNull();
        expect(parser.inviterName).toBe('');
        expect(parser.invitationId).toBe(0);
    });
});

describe('GroupInvitationCountParser', () =>
{
    it('reads the count and clamps a negative one to 0', () =>
    {
        const parser = new GroupInvitationCountParser();

        expect(parser.parse(wrapperOf(new BinaryWriter().writeInt(4)))).toBe(true);
        expect(parser.pendingCount).toBe(4);
        expect(parser.parse(wrapperOf(new BinaryWriter().writeInt(-2)))).toBe(true);
        expect(parser.pendingCount).toBe(0);
    });
});

describe('GroupInvitationActionResultParser', () =>
{
    it('reads a result with the count and the group', () =>
    {
        const writer = new BinaryWriter().writeInt(81).writeInt(7).writeInt(GroupInvitationAction.ACCEPT).writeInt(0)
            .writeByte(0).writeByte(1).writeInt(2).writeByte(1);

        writeSummary(writer, 7, 'Builders');

        const parser = new GroupInvitationActionResultParser();
        const wrapper = wrapperOf(writer);

        expect(parser.parse(wrapper)).toBe(true);
        expect(parser.invitationId).toBe(81);
        expect(parser.groupId).toBe(7);
        expect(parser.action).toBe(0);
        expect(parser.resultCode).toBe(0);
        expect(parser.invitationStillExists).toBe(false);
        expect(parser.pendingCount).toBe(2);
        expect(parser.group).toEqual(summaryOf(7, 'Builders'));
        expect(wrapper.bytesAvailable).toBe(false);
    });

    it('reads a failure without the optional blocks', () =>
    {
        const writer = new BinaryWriter().writeInt(81).writeInt(7).writeInt(GroupInvitationAction.ACCEPT).writeInt(4)
            .writeByte(1).writeByte(0).writeByte(0);

        const parser = new GroupInvitationActionResultParser();
        const wrapper = wrapperOf(writer);

        expect(parser.parse(wrapper)).toBe(true);
        expect(parser.resultCode).toBe(4);
        expect(parser.invitationStillExists).toBe(true);
        expect(parser.pendingCount).toBeNull();
        expect(parser.group).toBeNull();
        expect(wrapper.bytesAvailable).toBe(false);
    });
});

describe('GroupListResultParser', () =>
{
    it('reads invitation rows with their inviter', () =>
    {
        const writer = new BinaryWriter().writeInt(5).writeInt(0).writeInt(GroupListType.INVITATIONS).writeInt(0).writeInt(100)
            .writeString('').writeInt(2).writeInt(2);

        writeSummary(writer, 7, 'Builders').writeInt(81).writeInt(0).writeString('');
        writeSummary(writer, 8, 'Pixels').writeInt(82).writeInt(44).writeString('Ann');

        const parser = new GroupListResultParser();
        const wrapper = wrapperOf(writer);

        expect(parser.parse(wrapper)).toBe(true);
        expect(parser.requestId).toBe(5);
        expect(parser.listType).toBe(3);
        expect(parser.chunkSize).toBe(100);
        expect(parser.totalResults).toBe(2);
        expect(parser.entries).toEqual([
            { ...summaryOf(7, 'Builders'), invitationId: 81, inviterId: 0, inviterName: '', trendingScore: 0, creationDate: '' },
            { ...summaryOf(8, 'Pixels'), invitationId: 82, inviterId: 44, inviterName: 'Ann', trendingScore: 0, creationDate: '' }
        ]);
        expect(wrapper.bytesAvailable).toBe(false);
    });

    it('reads the trailing field of the trending and newest lists', () =>
    {
        const trending = new BinaryWriter().writeInt(1).writeInt(0).writeInt(GroupListType.TRENDING).writeInt(0).writeInt(100)
            .writeString('a').writeInt(1).writeInt(1);

        writeSummary(trending, 7, 'Builders').writeInt(90);

        const trendingParser = new GroupListResultParser();

        expect(trendingParser.parse(wrapperOf(trending))).toBe(true);
        expect(trendingParser.query).toBe('a');
        expect(trendingParser.entries[0].trendingScore).toBe(90);

        const newest = new BinaryWriter().writeInt(1).writeInt(0).writeInt(GroupListType.NEWEST).writeInt(0).writeInt(100)
            .writeString('').writeInt(1).writeInt(1);

        writeSummary(newest, 7, 'Builders').writeString('2026-12-01');

        const newestParser = new GroupListResultParser();

        expect(newestParser.parse(wrapperOf(newest))).toBe(true);
        expect(newestParser.entries[0].creationDate).toBe('2026-12-01');
    });

    it('rejects a negative row count and keeps no rows', () =>
    {
        const parser = new GroupListResultParser();
        const writer = new BinaryWriter().writeInt(1).writeInt(0).writeInt(3).writeInt(0).writeInt(100).writeString('').writeInt(0).writeInt(-1);

        expect(parser.parse(wrapperOf(writer))).toBe(false);
        expect(parser.entries).toEqual([]);
    });
});

describe('group invitation packets', () =>
{
    it('registers the four events under their ids', () =>
    {
        const events = new OctaneMessages().events;

        expect(IncomingHeader.GROUP_INVITATION_ACTION_RESULT).toBe(2354);
        expect(IncomingHeader.GROUP_INVITATION_CHANGED).toBe(1022);
        expect(IncomingHeader.GROUP_INVITATION_COUNT).toBe(1937);
        expect(IncomingHeader.GROUP_LIST_RESULT).toBe(9501);
        expect(events.get(2354)).toBe(GroupInvitationActionResultEvent);
        expect(events.get(1022)).toBe(GroupInvitationChangedEvent);
        expect(events.get(1937)).toBe(GroupInvitationCountEvent);
        expect(events.get(9501)).toBe(GroupListResultEvent);
    });

    it('registers the three composers under their ids', () =>
    {
        const composers = new OctaneMessages().composers;

        expect(OutgoingHeader.GROUP_INVITATION_RESPOND).toBe(187);
        expect(OutgoingHeader.GET_GROUP_LIST).toBe(2562);
        expect(OutgoingHeader.GROUP_INVITATIONS_REJECT_ALL).toBe(757);
        expect(composers.get(187)).toBe(RespondGroupInvitationComposer);
        expect(composers.get(2562)).toBe(GetGroupListComposer);
        expect(composers.get(757)).toBe(RejectAllGroupInvitationsComposer);
    });

    it('writes the answer of 187', () =>
    {
        expect(new RespondGroupInvitationComposer(81, GroupInvitationAnswer.ACCEPT).getMessageArray()).toEqual([ 81, 0 ]);
        expect(new RespondGroupInvitationComposer(81, GroupInvitationAnswer.REJECT).getMessageArray()).toEqual([ 81, 1 ]);
    });

    it('writes 2562 with the fixed chunk size and a trimmed query of at most 30 characters', () =>
    {
        expect(new GetGroupListComposer(4, GroupListType.INVITATIONS).getMessageArray()).toEqual([ 4, 3, 0, 100, '', 0 ]);
        expect(new GetGroupListComposer(5, 0, 2, '  ' + 'x'.repeat(40) + ' ').getMessageArray()).toEqual([ 5, 0, 2, 100, 'x'.repeat(30), 0 ]);
        expect(new GetGroupListComposer(6, 0, 0, '', 3).getMessageArray()).toEqual([ 6, 0, 0, 100, '', 3 ]);
    });

    it('sends no fields for 757', () =>
    {
        expect(new RejectAllGroupInvitationsComposer().getMessageArray()).toEqual([]);
    });

    it('throws after the composers with data are disposed', () =>
    {
        const respond = new RespondGroupInvitationComposer(1, 0);
        const list = new GetGroupListComposer(1, 3);

        respond.dispose();
        list.dispose();

        expect(() => respond.getMessageArray()).toThrow('RespondGroupInvitationComposer is disposed');
        expect(() => list.getMessageArray()).toThrow('GetGroupListComposer is disposed');
    });
});

describe('group invitation settings and invites', () =>
{
    it('reads 3946 and 2326', () =>
    {
        const settings = new GroupInvitationSettingsParser();

        expect(settings.parse(wrapperOf(new BinaryWriter().writeInt(8).writeInt(GroupInvitationSettingsMode.NOBODY)))).toBe(true);
        expect(settings.resultCode).toBe(8);
        expect(settings.mode).toBe(2);

        const sent = new GroupInvitationSentParser();

        expect(sent.parse(wrapperOf(new BinaryWriter().writeInt(7).writeInt(44).writeInt(12)))).toBe(true);
        expect([ sent.groupId, sent.userId, sent.resultCode ]).toEqual([ 7, 44, 12 ]);
    });

    it('writes the invite, cancel and settings composers', () =>
    {
        expect(new CancelGroupInvitationComposer(7, 81).getMessageArray()).toEqual([ 7, 81 ]);
        expect(new InviteFriendToGroupComposer(7, 44).getMessageArray()).toEqual([ 7, 44 ]);
        expect(new InviteRoomUserToGroupComposer(44).getMessageArray()).toEqual([ 44 ]);
        expect(new SaveGroupInvitationSettingsComposer(1).getMessageArray()).toEqual([ 1 ]);
        expect(new GetGroupInvitationSettingsComposer().getMessageArray()).toEqual([]);

        const cancel = new CancelGroupInvitationComposer(7, 81);

        cancel.dispose();

        expect(() => cancel.getMessageArray()).toThrow('CancelGroupInvitationComposer is disposed');
    });

    it('registers them under their ids', () =>
    {
        const messages = new OctaneMessages();

        expect(messages.events.get(3946)).toBe(GroupInvitationSettingsEvent);
        expect(messages.events.get(2326)).toBe(GroupInvitationSentEvent);
        expect(messages.composers.get(2411)).toBe(CancelGroupInvitationComposer);
        expect(messages.composers.get(2711)).toBe(InviteFriendToGroupComposer);
        expect(messages.composers.get(1451)).toBe(InviteRoomUserToGroupComposer);
        expect(messages.composers.get(9500)).toBe(GetGroupInvitationSettingsComposer);
        expect(messages.composers.get(9499)).toBe(SaveGroupInvitationSettingsComposer);
    });

    it('reads the invitation id of an invited member row only', () =>
    {
        const writer = new BinaryWriter().writeInt(7).writeString('Builders').writeInt(300).writeString('b05').writeInt(2).writeInt(2);

        writer.writeInt(GroupRank.MEMBER).writeInt(10).writeString('Ann').writeString('hd-180-1').writeString('1-1-2026');
        writer.writeInt(GroupRank.INVITED).writeInt(11).writeString('Bob').writeString('hd-180-1').writeString('2-1-2026').writeInt(81);
        writer.writeByte(1).writeInt(14).writeInt(0).writeInt(4).writeString('');

        const parser = new GroupMembersParser();
        const wrapper = wrapperOf(writer);

        expect(parser.parse(wrapper)).toBe(true);
        expect(parser.result.map(member => [ member.rank, member.id, member.invitationId ])).toEqual([ [ 2, 10, 0 ], [ 5, 11, 81 ] ]);
        expect(parser.level).toBe(4);
        expect(wrapper.bytesAvailable).toBe(false);
    });
});
