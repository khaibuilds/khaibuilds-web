# Demonstrations on KhaiBuilds

The current examples at `/projects/` and `/vi/projects/` are made for this site. Earlier portfolio selections have been retired. These examples illustrate implementation choices and carry no customer endorsement.

## Line cleaner

Enter two identical lines separated by a blank line. The result should contain one line. Surrounding spaces are trimmed. A different letter case should remain distinct. Reset restores the localized sample.

Paste a list containing more than 20,000 Unicode code points. The entire input should stay editable, the warning should appear and the previous result should be cleared. Copy must stay disabled until the list is within the limit and contains at least one nonblank entry. Test pasting over a selection as well as replacing the whole list.

Replace the sample once, twice and with an over-limit list. After each scenario, reset and use Undo and Redo. Only the original sample should remain. Check the actual clipboard after copying. Paste a new list, undo and redo that edit, then check the clipboard again. Run in English and Vietnamese.

## Mobile layout fix

On the home and examples pages, choose Before. The skill labels overflow a single row inside the phone. Choose After to see all four labels wrap onto as many rows as necessary. The displayed CSS and the flex layout use the same radio selection. Test with arrow keys and touch, with and without JavaScript. Only the skill list should clip in the Before state. The page itself should never scroll sideways.

## Navigation and domain catalog

Check the landscape header at 880, 881, 915, 932, 1024 and 1280 CSS pixels with a browser minimum font size up to 32 px. Keep the contact label on one line and reachable by touch.

The domain collaboration group displays its heading, count, six names and one email action. The tests reject extra text even without CSS classes. They also check the localized proposal draft and each of the 16 individual inquiries per language.

## Publication boundary

Keep demonstrations local. Avoid names, links, logos or outcomes from unrelated projects. Test public routes, social metadata and static output together. No private inputs are required.
