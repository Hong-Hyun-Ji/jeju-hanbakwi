import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../chat.dart';
import '../controllers/consent_controller.dart';
import '../controllers/chat_controller.dart';
import '../dict.dart';
import '../i18n.dart';
import '../screens/privacy_screen.dart';
import '../theme.dart';
import 'chat_mascot.dart';

/// 오른쪽 아래에 떠 있는 안내 챗봇 "아라" 버튼. 누르면 아래에서 채팅창이 올라옵니다.
/// (웹 brewery/src/components/ChatBot.tsx 를 옮김. 글은 사전의 chat.*, 서버는 AppScope 의 api)
/// 대화는 이 버튼이 붙은 화면이 살아 있는 동안 이어집니다. 창을 닫았다 열어도 남아 있습니다.
class ChatBotButton extends StatefulWidget {
  const ChatBotButton({super.key});

  @override
  State<ChatBotButton> createState() => _ChatBotButtonState();
}

class _ChatBotButtonState extends State<ChatBotButton> {
  ChatController? _chat;

  @override
  void dispose() {
    _chat?.dispose();
    super.dispose();
  }

  void _open() {
    // 서버(api)는 AppScope 에서 꺼내므로 initState 가 아닌 여기서 한 번만 만듭니다.
    final scope = AppScope.of(context);
    final chat = _chat ??= ChatController(api: scope.api, onConsentRequired: scope.consent.withdraw);
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      backgroundColor: AppColors.paper,
      shape: const RoundedRectangleBorder(),
      builder: (_) => _ChatSheet(chat: chat),
    );
  }

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Semantics(
      button: true,
      label: t.text('chat.open'),
      excludeSemantics: true,
      child: Material(
        color: AppColors.paper,
        elevation: 6,
        shape: const StadiumBorder(side: BorderSide(color: AppColors.line)),
        child: InkWell(
          customBorder: const StadiumBorder(),
          onTap: _open,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(6, 6, 16, 6),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 52,
                  height: 52,
                  alignment: Alignment.center,
                  decoration: const BoxDecoration(color: AppColors.mist, shape: BoxShape.circle),
                  child: const ChatMascot(size: 40),
                ),
                const SizedBox(width: 8),
                Text(t.text('chat.open'), style: const TextStyle(fontSize: 14, color: AppColors.ink)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _ChatSheet extends StatefulWidget {
  const _ChatSheet({required this.chat});

  final ChatController chat;

  @override
  State<_ChatSheet> createState() => _ChatSheetState();
}

class _ChatSheetState extends State<_ChatSheet> {
  final _input = TextEditingController();
  final _scroll = ScrollController();
  bool _tooLong = false;
  bool _checked = false; // 동의 체크칸

  ChatController get chat => widget.chat;

  @override
  void initState() {
    super.initState();
    chat.addListener(_toBottom);
  }

  @override
  void dispose() {
    chat.removeListener(_toBottom);
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  // 새 글이 오면 맨 아래로
  void _toBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scroll.hasClients) {
        _scroll.animateTo(_scroll.position.maxScrollExtent, duration: const Duration(milliseconds: 200), curve: Curves.easeOut);
      }
    });
  }

  void _submit(String raw) {
    if (!AppScope.of(context).consent.agreed || chat.phase == ChatPhase.sending) return;
    final checked = checkInput(raw);
    if (!checked.ok) {
      setState(() => _tooLong = checked.reason == 'tooLong');
      return;
    }
    setState(() => _tooLong = false);
    _input.clear();
    chat.send(checked.text!, AppScope.of(context).lang.value);
  }

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final lang = AppScope.of(context).lang.value;
    final consent = AppScope.of(context).consent;
    final keyboard = MediaQuery.of(context).viewInsets.bottom;
    return AnimatedPadding(
      duration: const Duration(milliseconds: 100),
      padding: EdgeInsets.only(bottom: keyboard),
      child: SizedBox(
        height: MediaQuery.of(context).size.height * 0.88,
        child: ListenableBuilder(
          listenable: Listenable.merge([chat, consent]),
          builder: (context, _) {
            final asked = chat.messages.any((m) => m.role == 'user');
            return Column(
              children: [
                _header(t, asked),
                if (!consent.agreed)
                  Expanded(child: _consentPanel(t, consent))
                else ...[
                Expanded(
                  child: ListView(
                    controller: _scroll,
                    padding: const EdgeInsets.all(16),
                    children: [
                      _Bubble(from: 'assistant', text: t.text('chat.greeting')),
                      if (!asked)
                        Padding(
                          padding: const EdgeInsets.only(top: 8),
                          child: Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            children: [
                              for (final s in t.texts('chat.suggestions'))
                                OutlinedButton(
                                  onPressed: () => _submit(s),
                                  style: OutlinedButton.styleFrom(
                                    foregroundColor: AppColors.red,
                                    side: const BorderSide(color: AppColors.red),
                                    shape: const RoundedRectangleBorder(),
                                  ),
                                  child: Text(s, style: const TextStyle(fontSize: 14)),
                                ),
                            ],
                          ),
                        ),
                      for (final m in chat.messages) _Bubble(from: m.role, text: m.content),
                      if (chat.phase == ChatPhase.sending)
                        Padding(
                          padding: const EdgeInsets.only(top: 8),
                          child: Text(t.text('chat.thinking'), style: const TextStyle(fontSize: 14, color: AppColors.muted)),
                        ),
                      if (chat.phase == ChatPhase.error) _errorBox(t, lang),
                    ],
                  ),
                ),
                _footer(t, consent),
                ],
              ],
            );
          },
        ),
      ),
    );
  }

  static final _linkStyle = TextButton.styleFrom(
    foregroundColor: AppColors.muted,
    minimumSize: const Size(48, 40),
    padding: const EdgeInsets.only(right: 12),
    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
  );
  static const _linkText = TextStyle(fontSize: 12, decoration: TextDecoration.underline);

  void _openPolicy() => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const PrivacyScreen()));

  /// 처음 쓸 때 보이는 동의 안내. 체크해야 [동의하고 시작하기] 가 켜집니다. (웹 ChatBot.tsx 의 동의 화면)
  Widget _consentPanel(Dict t, ChatConsentController consent) {
    // 안내는 스크롤, 체크칸과 버튼은 아래에 고정해서 작은 화면에서도 바로 눌러지게 합니다.
    return Column(
      children: [
        Expanded(
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              if (chat.consentChanged)
                Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(color: AppColors.mist, border: Border.all(color: AppColors.red.withValues(alpha: 0.4))),
                  child: Text(t.text('chat.errors.consent'), style: const TextStyle(fontSize: 13, color: AppColors.red)),
                ),
              Text(t.text('chat.consent.title'), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
              const SizedBox(height: 8),
              Text(t.text('chat.consent.intro'), style: const TextStyle(fontSize: 14, height: 1.5)),
              const SizedBox(height: 12),
              Container(
                decoration: BoxDecoration(border: Border.all(color: AppColors.line)),
                child: Column(
                  children: [
                    for (final (i, row) in t.items('chat.consent.rows').indexed)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        decoration: BoxDecoration(border: i == 0 ? null : const Border(top: BorderSide(color: AppColors.line))),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            SizedBox(width: 84, child: Text(row['k'] as String, style: const TextStyle(fontSize: 13, color: AppColors.muted))),
                            Expanded(child: Text(row['v'] as String, style: const TextStyle(fontSize: 13, height: 1.5))),
                          ],
                        ),
                      ),
                  ],
                ),
              ),
              Align(
                alignment: Alignment.centerLeft,
                child: TextButton(
                  onPressed: _openPolicy,
                  style: TextButton.styleFrom(foregroundColor: AppColors.ink, padding: EdgeInsets.zero, minimumSize: const Size(48, 44)),
                  child: Text(t.text('chat.consent.readMore'), style: const TextStyle(fontSize: 14, decoration: TextDecoration.underline)),
                ),
              ),
            ],
          ),
        ),
        Container(
          decoration: const BoxDecoration(border: Border(top: BorderSide(color: AppColors.line))),
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
          child: Column(
            children: [
              CheckboxListTile(
                value: _checked,
                onChanged: (v) => setState(() => _checked = v ?? false),
                controlAffinity: ListTileControlAffinity.leading,
                contentPadding: EdgeInsets.zero,
                activeColor: AppColors.red,
                title: Text(t.text('chat.consent.agree'), style: const TextStyle(fontSize: 13, height: 1.5)),
              ),
              Row(
                children: [
                  Expanded(
                    child: FilledButton(
                      onPressed: _checked
                          ? () {
                              consent.agree();
                              chat.clearConsentChanged();
                            }
                          : null,
                      style: FilledButton.styleFrom(backgroundColor: AppColors.red, shape: const RoundedRectangleBorder(), minimumSize: const Size(0, 48)),
                      child: Text(t.text('chat.consent.start')),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () => Navigator.of(context).pop(),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: AppColors.ink,
                        side: const BorderSide(color: AppColors.dark),
                        shape: const RoundedRectangleBorder(),
                        minimumSize: const Size(0, 48),
                      ),
                      child: Text(t.text('chat.consent.decline')),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _header(Dict t, bool asked) {
    return Container(
      color: AppColors.dark,
      padding: const EdgeInsets.fromLTRB(16, 12, 4, 12),
      child: Row(
        children: [
          Container(
            width: 48,
            height: 48,
            alignment: Alignment.center,
            decoration: const BoxDecoration(color: AppColors.mist, shape: BoxShape.circle),
            child: ChatMascot(size: 38, talking: chat.phase == ChatPhase.sending, semanticLabel: t.text('chat.imageAlt')),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(t.text('chat.title'), style: const TextStyle(color: Colors.white, fontSize: 16)),
                Text(
                  t.text('chat.subtitle'),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(color: AppColors.onDark(0.7), fontSize: 12),
                ),
              ],
            ),
          ),
          if (asked)
            TextButton(
              onPressed: chat.reset,
              style: TextButton.styleFrom(foregroundColor: AppColors.onDark(0.85), minimumSize: const Size(48, 48)),
              child: Text(t.text('chat.reset'), style: const TextStyle(fontSize: 12, decoration: TextDecoration.underline)),
            ),
          IconButton(
            tooltip: t.text('chat.close'),
            color: AppColors.onDark(0.85),
            icon: const Icon(Icons.close),
            onPressed: () => Navigator.of(context).pop(),
          ),
        ],
      ),
    );
  }

  Widget _errorBox(Dict t, Lang lang) {
    final kind = chat.error ?? ChatErrorKind.failed;
    return Container(
      margin: const EdgeInsets.only(top: 12),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: AppColors.mist, border: Border.all(color: AppColors.red.withValues(alpha: 0.4))),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(t.text('chat.errors.${kind.name}'), style: const TextStyle(fontSize: 14)),
          if (kind != ChatErrorKind.notReady)
            Padding(
              padding: const EdgeInsets.only(top: 8),
              child: OutlinedButton(
                onPressed: () => chat.retry(lang),
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppColors.ink,
                  side: const BorderSide(color: AppColors.dark),
                  shape: const RoundedRectangleBorder(),
                ),
                child: Text(t.text('chat.retry')),
              ),
            ),
        ],
      ),
    );
  }

  Widget _footer(Dict t, ChatConsentController consent) {
    return Container(
      decoration: const BoxDecoration(border: Border(top: BorderSide(color: AppColors.line))),
      padding: const EdgeInsets.fromLTRB(12, 12, 12, 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (_tooLong)
            Padding(
              padding: const EdgeInsets.only(bottom: 4),
              child: Text(t.text('chat.errors.tooLong'), style: const TextStyle(fontSize: 12, color: AppColors.red)),
            ),
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(
                child: TextField(
                  controller: _input,
                  minLines: 1,
                  maxLines: 4,
                  textInputAction: TextInputAction.send,
                  onSubmitted: _submit,
                  onChanged: (_) {
                    if (_tooLong) setState(() => _tooLong = false);
                  },
                  decoration: InputDecoration(
                    hintText: t.text('chat.placeholder'),
                    border: const OutlineInputBorder(borderRadius: BorderRadius.zero),
                    contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              FilledButton(
                onPressed: chat.phase == ChatPhase.sending ? null : () => _submit(_input.text),
                style: FilledButton.styleFrom(
                  backgroundColor: AppColors.red,
                  shape: const RoundedRectangleBorder(),
                  minimumSize: const Size(64, 48),
                ),
                child: Text(t.text('chat.send')),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(t.text('chat.note'), style: const TextStyle(fontSize: 12, color: AppColors.muted, height: 1.4)),
          Wrap(
            // 좁은 화면에서 영어 · 중국어 글이 길어도 줄을 바꿔 넘치지 않게 합니다.
            children: [
              TextButton(
                onPressed: _openPolicy,
                style: _linkStyle,
                child: Text(t.text('chat.consent.policy'), style: _linkText),
              ),
              TextButton(
                onPressed: () {
                  chat.reset(); // 철회하면 지금 대화도 지웁니다
                  consent.withdraw();
                  setState(() => _checked = false);
                },
                style: _linkStyle,
                child: Text(t.text('chat.consent.withdraw'), style: _linkText),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _Bubble extends StatelessWidget {
  const _Bubble({required this.from, required this.text});

  final String from;
  final String text;

  @override
  Widget build(BuildContext context) {
    final mine = from == 'user';
    return Padding(
      padding: const EdgeInsets.only(top: 12),
      child: Align(
        alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.82),
          child: Container(
            color: mine ? AppColors.dark : AppColors.mist,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            child: Text(text, style: TextStyle(fontSize: 14, height: 1.5, color: mine ? Colors.white : AppColors.ink)),
          ),
        ),
      ),
    );
  }
}
