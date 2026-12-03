# NeuroZesty site

Live at https://neurozesty.org (GitHub Pages, main branch, custom domain via CNAME).

Files
- index.html  The whole NeuroZesty site (static).
- journal.html, preorder.html, college-to-career.html  Extra pages. preorder.html uses Stripe payment links.
- images/  Site images.

How things connect
- NeuroZesTea (private parent community) lives in GoHighLevel: https://portal.theorbitsuite.com/communities/groups/neurozestea/home. Membership is $19/month, set under the group's Settings > Subscriptions in GoHighLevel. Join and sign-in buttons on the site go there.
- NeuroZesTees (shirts): each "Buy now" button is a Stripe payment link with a size dropdown and shipping address at checkout.
- College to Career is members-only content; college-to-career.html points to the community.
- Newsletter: the sign-up form currently opens a pre-filled email to hello@theorbitsuite.com until a GoHighLevel form is connected.
