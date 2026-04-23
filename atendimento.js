const { 
  Client, 
  GatewayIntentBits, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  PermissionsBitField 
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const TOKEN = "MTQ5NjY2MDQ5MDU0NDIxODExMg.GZeRCX.pr815yt9EHEY_pnCuJ5e7igNz22iV3q_ftoTK4"; // ⚠️ TROCA ISSO
const CANAL_ID = "1496290327596896438";
const CATEGORIA_ID = "1496665998445772954";
const STAFF_ROLE_ID = "1496296490820173855"; // 👈 coloca aqui

client.once('ready', async () => {
  console.log(`Logado como ${client.user.tag}`);

  const canal = await client.channels.fetch(CANAL_ID);

  const embed = new EmbedBuilder()
    .setTitle('**Crime - Atendimento**')
    .setDescription(
      "• **Teve algum problema ou dúvida?**\n" +
      "Abra um ticket e explique sua situação.\n\n" +

      "• **A equipe irá te responder o mais rápido possível.**"
    )
    .setColor(0x2b2d31)
    .setImage('https://i.imgur.com/ZwQ08f1.jpeg');

  const botao = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('abrir_ticket')
      .setLabel('Solicitar Atendimento')
      .setStyle(ButtonStyle.Secondary)
  );

  await canal.send({ embeds: [embed], components: [botao] });
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return;

  // 🔓 ABRIR TICKET
  if (interaction.customId === 'abrir_ticket') {

    const guild = interaction.guild;

    const existente = guild.channels.cache.find(c => 
      c.name === `ticket-${interaction.user.id}`
    );

    if (existente) {
      return interaction.reply({ 
        content: 'Ja existe um ticket aberto.', 
        ephemeral: true 
      });
    }

    const canal = await guild.channels.create({
      name: `ticket-${interaction.user.id}`,
      type: 0,
      parent: CATEGORIA_ID,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionsBitField.Flags.ViewChannel]
        },
        {
          id: interaction.user.id,
          allow: [PermissionsBitField.Flags.ViewChannel]
        },
        {
          id: STAFF_ROLE_ID,
          allow: [PermissionsBitField.Flags.ViewChannel]
        }
      ]
    });

    const embedTicket = new EmbedBuilder()
      .setTitle("🎫 Ticket Aberto")
      .setDescription(
        `Olá ${interaction.user}!\n\n` +
        `Explique seu problema e aguarde a equipe.\n\n` +
        `🔔 <@&${STAFF_ROLE_ID}> foi notificado.`
      )
      .setColor(0x2b2d31);

    const botaoFechar = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('fechar_ticket')
        .setLabel('Fechar Ticket')
        .setStyle(ButtonStyle.Secondary)
    );

    await canal.send({
      content: `<@&${STAFF_ROLE_ID}>`,
      embeds: [embedTicket],
      components: [botaoFechar]
    });

    await interaction.reply({
      content: `Atendimento iniciado em: ${canal}`,
      ephemeral: true
    });
  }

  // 🔒 FECHAR TICKET
  if (interaction.customId === 'fechar_ticket') {

    const membro = interaction.member;

    if (!membro.roles.cache.has(STAFF_ROLE_ID)) {
      return interaction.reply({
        content: "❌ Você não tem permissão para fechar este ticket.",
        ephemeral: true
      });
    }

    await interaction.reply("🔒 Fechando ticket...");

    setTimeout(() => {
      interaction.channel.delete();
    }, 3000);
  }
});

client.login(TOKEN);