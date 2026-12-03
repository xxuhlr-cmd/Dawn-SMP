
import {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
} from 'discord.js';

import { successEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { getGuildConfig, setGuildConfig } from '../../services/config/guildConfig.js';

export default {
    data: new SlashCommandBuilder()
        .setName('autopunish')
        .setDescription('Configure automatic channel moderation')

        .addChannelOption(option =>
            option
                .setName('channel')
                .setDescription('The channel to monitor')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        )

        .addStringOption(option =>
            option
                .setName('action')
                .setDescription('Choose the automatic moderation action')
                .setRequired(true)
                .addChoices(
                    { name: 'Ban', value: 'ban' },
                    { name: 'Kick', value: 'kick' },
                    { name: 'Disable', value: 'off' }
                )
        )

        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator
        ),

    category: 'moderation',

    async execute(interaction, config, client) {
        if (
            !interaction.memberPermissions?.has(
                PermissionFlagsBits.Administrator
            )
        ) {
            return interaction.reply({
                content: 'You need Administrator permission to use this command.',
                ephemeral: true,
            });
        }

        const channel = interaction.options.getChannel('channel');
        const action = interaction.options.getString('action');

        const currentConfig = await getGuildConfig(
            client,
            interaction.guild.id
        );

        const autoPunish = action === 'off'
            ? {
                enabled: false,
                channelId: null,
                action: 'ban',
            }
            : {
                enabled: true,
                channelId: channel.id,
                action,
            };

        await setGuildConfig(
            client,
            interaction.guild.id,
            {
                ...currentConfig,
                autoPunish,
            }
        );

        const description = action === 'off'
            ? 'Automatic channel moderation has been disabled.'
            : [
                `**Channel:** ${channel}`,
                `**Action:** ${action.toUpperCase()}`,
                '',
                'Automatic moderation is now enabled.',
            ].join('\n');

        await InteractionHelper.universalReply(interaction, {
            embeds: [
                successEmbed(
                    action === 'off'
                        ? 'Auto Punish Disabled'
                        : 'Auto Punish Enabled',
                    description
                ),
            ],
        });
    },
};
