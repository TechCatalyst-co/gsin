import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../brand.dart';
import '../config.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';

/// The publisher's contact page, inside the app (Google Play News policy).
/// Mirrors the web's /contact (client/src/pages/Contact.jsx).
class ContactScreen extends StatelessWidget {
  const ContactScreen({super.key});

  Future<void> _email(BuildContext context) async {
    final opened = await openEmail(Brand.supportEmail, subject: '${Brand.name} app');
    if (opened || !context.mounted) return;
    await Clipboard.setData(const ClipboardData(text: Brand.supportEmail));
    if (!context.mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('No mail app found. Address copied: ${Brand.supportEmail}')),
    );
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    Widget heading(String text) => Padding(
          padding: const EdgeInsets.only(top: 22, bottom: 8),
          child: Text(text, style: display(size: 15, weight: FontWeight.w600, color: p.ink)),
        );
    Widget body(String text) => Text(text, style: reading(size: 14.5, color: p.ink2, height: 1.45));

    return Scaffold(
      appBar: AppBar(title: const Text('Contact us')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 32),
        children: [
          body('${Brand.name} is published by ${Brand.operatorName}, doing business as ${Brand.operatorDba}. '
              'Write to us any time; every message reaches the editors.'),
          heading('Email'),
          SelectableText(Brand.supportEmail, style: display(size: 18, weight: FontWeight.w600, color: p.link)),
          const SizedBox(height: 12),
          Align(
            alignment: Alignment.centerLeft,
            child: FilledButton.icon(
              onPressed: () => _email(context),
              icon: const Icon(Icons.mail_outline, size: 18),
              label: const Text('Email us'),
            ),
          ),
          heading('Write to us about'),
          for (final line in const [
            'A correction or an error in a story or summary',
            'Attribution, source or takedown requests from publishers',
            'Help with your account, the Daily Brief email or alerts',
            'Feedback, tips and everything else',
          ])
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('•  ', style: reading(size: 14.5, color: p.slate)),
                Expanded(child: body(line)),
              ]),
            ),
          heading('Publisher'),
          body('${Brand.operatorName}\nd/b/a ${Brand.operatorDba}'),
          const SizedBox(height: 6),
          Align(
            alignment: Alignment.centerLeft,
            child: TextButton.icon(
              style: TextButton.styleFrom(padding: EdgeInsets.zero),
              onPressed: () => openExternal(Brand.operatorWebsite),
              icon: const Icon(Icons.open_in_new, size: 16),
              label: Text(Brand.operatorWebsite.replaceFirst('https://', '')),
            ),
          ),
          const SizedBox(height: 18),
          Text(
            'Every story credits and links its original publisher.',
            style: reading(size: 12.5, color: p.slate, height: 1.4),
          ),
          Align(
            alignment: Alignment.centerLeft,
            child: TextButton(
              style: TextButton.styleFrom(padding: EdgeInsets.zero),
              onPressed: () => openExternal('$webBaseUrl/contact'),
              child: const Text('Contact page on the web'),
            ),
          ),
        ],
      ),
    );
  }
}
