const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, Events } = require('discord.js');
const express = require('express');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers] });

// Track users on second chance
const secondChance = new Set();

// --- Express web server for UptimeRobot ---
const app = express();
const PORT = 3000;

app.get('/', (req, res) => {
    console.log('UptimeRobot ping received at', new Date().toLocaleTimeString());
    res.send('Bot is alive!');
});

app.listen(PORT, () => console.log(`Web server running on port ${PORT}`));

// --- Self-ping to keep Repl alive ---
setInterval(() => {
    fetch(`https://discordbot.replit123111.repl.co/`).catch(() => {});
}, 60 * 1000); // every 1 minute

// --- Discord Bot ---
client.once(Events.ClientReady, () => {
    console.log('Bot is online!');
});

client.on(Events.MessageCreate, async message => {
    if (message.content === '.scammed') {
        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('yes_join')
                    .setLabel('Yes')
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId('no_join')
                    .setLabel('No')
                    .setStyle(ButtonStyle.Danger)
            );

        await message.channel.send({
            content: 'You just got **scammed!** If you want to join us and possibly make some **money/pets/items**, click Yes below to join!',
            components: [row],
        });
    }
});

client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isButton()) return;

    const role = interaction.guild.roles.cache.get('1388462770353078272');

    if (interaction.customId === 'yes_join') {
        if (role) await interaction.member.roles.add(role);

        await interaction.reply({ 
            content: `${interaction.user} clicked **Yes**. Thank you for joining! To start **hitting**, head to https://discord.com/channels/1388460335253426246/1388467834459521054. If you are wanting to buy middleman role, DM <@970436754576408667> or <@1311135349820624959> to learn more.`,
            ephemeral: false 
        });

        secondChance.delete(interaction.user.id);
        console.log(`${interaction.user.tag} clicked YES at ${new Date().toLocaleTimeString()}`);

    } else if (interaction.customId === 'no_join') {
        if (!secondChance.has(interaction.user.id)) {
            secondChance.add(interaction.user.id);

            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('yes_join')
                        .setLabel('Yes')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId('no_join')
                        .setLabel('No')
                        .setStyle(ButtonStyle.Danger)
                );

            await interaction.reply({
                content: `${interaction.user} clicked **No**. Are you sure you don't want to join and scam? Click Yes to join or No again to be banned.`,
                components: [row],
                ephemeral: false
            });
            console.log(`${interaction.user.tag} clicked NO (first time) at ${new Date().toLocaleTimeString()}`);

        } else {
            secondChance.delete(interaction.user.id);
            await interaction.reply({
                content: `${interaction.user} clicked **No** twice. They are now banned!`,
                ephemeral: false
            });

            console.log(`${interaction.user.tag} clicked NO (second time) and was banned at ${new Date().toLocaleTimeString()}`);

            try {
                await interaction.member.ban({ reason: 'Clicked No twice on scam join.' });
            } catch (err) {
                console.log('Failed to ban:', interaction.user.tag, err);
            }
        }
    }
});

client.login(process.env.TOKEN);
