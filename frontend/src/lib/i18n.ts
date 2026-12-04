/**
 * i18n - Bilingual text (Hindi default + English)
 * Usage: t('login.title') returns Hindi or English based on current lang
 */

export type Lang = 'hi' | 'en'

// All UI strings: Hindi (hi) + English (en)
const translations = {
  // ── Auth ────────────────────────────────────────────────────────────────
  'login.brand':           { hi: 'डेयरी मैनेजर',       en: 'Dairy Manager'           },
  'login.tagline':         { hi: 'दूध का पूरा हिसाब, एक जगह', en: 'Complete milk records, one place' },
  'login.title':           { hi: 'अपने खाते में login करें', en: 'Login to your account' },
  'login.email':           { hi: 'Email',               en: 'Email'                   },
  'login.password':        { hi: 'Password',            en: 'Password'                },
  'login.submit':          { hi: 'लॉगिन',              en: 'Login'                   },
  'login.forgot':          { hi: 'पासवर्ड भूल गए?',   en: 'Forgot password?'        },
  'login.contact_admin':   { hi: 'Account के लिए Admin से संपर्क करें', en: 'Contact Admin for account' },
  'login.email_ph':        { hi: 'owner@sharmadairy.com', en: 'owner@sharmadairy.com' },
  'login.benefits.1':      { hi: '• रोज़ की entry तेज़ी से', en: '• Fast daily entries'  },
  'login.benefits.2':      { hi: '• FAT के हिसाब से अपने आप रेट', en: '• Auto rate by FAT'    },
  'login.benefits.3':      { hi: '• Bill, पासबुक और रिपोर्ट', en: '• Bills, passbook & reports' },

  'forgot.title':          { hi: 'पासवर्ड भूल गए?',   en: 'Forgot Password?'        },
  'forgot.subtitle':       { hi: 'Email डालें, reset link भेजेंगे', en: 'Enter email, we\'ll send reset link' },
  'forgot.submit':         { hi: 'Reset link भेजें',   en: 'Send Reset Link'         },
  'forgot.back':           { hi: 'Login पर वापस जाएं', en: 'Back to Login'           },
  'forgot.sent':           { hi: 'अगर यह email registered है तो link भेज दिया गया है', en: 'If email is registered, link has been sent' },

  'reset.title':           { hi: 'नया Password बनाएं', en: 'Create New Password'     },
  'reset.new_password':    { hi: 'नया Password',       en: 'New Password'            },
  'reset.confirm':         { hi: 'Password दोबारा डालें', en: 'Confirm Password'     },
  'reset.submit':          { hi: 'Password सेव करें', en: 'Save Password'           },
  'reset.strength':        { hi: 'पासवर्ड की ताकत',   en: 'Password strength'       },

  'setpwd.title':          { hi: 'नया Password ज़रूरी है', en: 'New Password Required'  },
  'setpwd.subtitle':       { hi: 'Admin ने temporary password दिया था। अब नया बनाएं।', en: 'Admin gave temporary password. Create a new one.' },

  // ── Navigation ──────────────────────────────────────────────────────────
  'nav.dashboard':         { hi: 'Dashboard',          en: 'Dashboard'               },
  'nav.dairies':           { hi: 'Dairies',            en: 'Dairies'                 },
  'nav.plans':             { hi: 'Plans',              en: 'Plans'                   },
  'nav.announcements':     { hi: 'Announcements',      en: 'Announcements'           },
  'nav.audit':             { hi: 'Audit Log',          en: 'Audit Log'               },
  'nav.entry':             { hi: 'दूध Entry',           en: 'Milk Entry'              },
  'nav.register':          { hi: 'Register',           en: 'Register'                },
  'nav.customers':         { hi: 'Customers',          en: 'Customers'               },
  'nav.rates':             { hi: 'Rates',              en: 'Rates'                   },
  'nav.products':          { hi: 'Products',           en: 'Products'                },
  'nav.bills':             { hi: 'Bills',              en: 'Bills'                   },
  'nav.payments':          { hi: 'Payments',           en: 'Payments'                },
  'nav.reports':           { hi: 'Reports',            en: 'Reports'                 },
  'nav.settings':          { hi: 'Settings',           en: 'Settings'                },
  'nav.logout':            { hi: 'Logout',             en: 'Logout'                  },
  'nav.more':              { hi: 'More',               en: 'More'                    },

  // ── Admin Dashboard ──────────────────────────────────────────────────────
  'admin.dashboard.title': { hi: 'Super Admin Dashboard', en: 'Super Admin Dashboard' },
  'admin.add_dairy':       { hi: '+ Dairy जोड़ें',      en: '+ Add Dairy'            },
  'admin.total_dairies':   { hi: 'कुल Dairies',         en: 'Total Dairies'          },
  'admin.active':          { hi: 'Active',              en: 'Active'                  },
  'admin.trial':           { hi: 'Trial',               en: 'Trial'                   },
  'admin.expired':         { hi: 'Expired',             en: 'Expired'                 },
  'admin.entries_today':   { hi: 'आज की entries',       en: "Today's entries"        },
  'admin.expiring_soon':   { hi: 'अगले 7 दिन में expire', en: 'Expiring in 7 days'  },
  'admin.recent_dairies':  { hi: 'हाल में जुड़ी dairies', en: 'Recently added dairies' },
  'admin.monthly_chart':   { hi: 'नई dairies (महीने के हिसाब से)', en: 'New dairies (by month)' },
  'admin.plan_dist':       { hi: 'Plan के हिसाब से',    en: 'By plan type'            },

  // ── Dairy List ───────────────────────────────────────────────────────────
  'admin.dairies.title':   { hi: 'सभी Dairies',         en: 'All Dairies'             },
  'admin.dairies.search':  { hi: 'Dairy, Owner या Phone खोजें...', en: 'Search dairy, owner or phone...' },
  'admin.dairies.owner':   { hi: 'Owner',               en: 'Owner'                   },
  'admin.dairies.plan':    { hi: 'Plan',                en: 'Plan'                    },
  'admin.dairies.expiry':  { hi: 'Expiry',              en: 'Expiry'                  },
  'admin.dairies.status':  { hi: 'Status',              en: 'Status'                  },
  'admin.dairies.customers': { hi: 'Customers',         en: 'Customers'               },
  'admin.dairies.actions': { hi: 'Actions',             en: 'Actions'                 },
  'admin.dairies.village': { hi: 'गाँव',                en: 'Village'                 },
  'admin.suspend':         { hi: 'Suspend',             en: 'Suspend'                 },
  'admin.activate':        { hi: 'Activate',            en: 'Activate'                },
  'admin.view':            { hi: 'देखें',                en: 'View'                    },
  'admin.edit':            { hi: 'Edit',                en: 'Edit'                    },
  'admin.login_as':        { hi: 'Login as Owner',      en: 'Login as Owner'          },

  // ── Status Labels ────────────────────────────────────────────────────────
  'status.trial':          { hi: 'Trial',               en: 'Trial'                   },
  'status.active':         { hi: 'Active',              en: 'Active'                  },
  'status.expired':        { hi: 'Expired',             en: 'Expired'                 },
  'status.suspended':      { hi: 'Suspended',           en: 'Suspended'               },
  'status.draft':          { hi: 'Draft',               en: 'Draft'                   },
  'status.finalized':      { hi: 'Finalized',           en: 'Finalized'               },
  'status.partial':        { hi: 'Partial',             en: 'Partial'                 },
  'status.paid':           { hi: 'Paid',                en: 'Paid'                    },

  // ── Common ───────────────────────────────────────────────────────────────
  'common.save':           { hi: 'सहेजें',              en: 'Save'                    },
  'common.cancel':         { hi: 'रद्द',                en: 'Cancel'                  },
  'common.delete':         { hi: 'हटाएं',               en: 'Delete'                  },
  'common.edit':           { hi: 'Edit',                en: 'Edit'                    },
  'common.add':            { hi: 'जोड़ें',               en: 'Add'                     },
  'common.search':         { hi: 'खोजें',               en: 'Search'                  },
  'common.filter':         { hi: 'Filter',              en: 'Filter'                  },
  'common.export':         { hi: 'Export',              en: 'Export'                  },
  'common.loading':        { hi: 'लोड हो रहा है...',   en: 'Loading...'              },
  'common.error':          { hi: 'कुछ गड़बड़ हुई',     en: 'Something went wrong'    },
  'common.retry':          { hi: 'दोबारा कोशिश करें', en: 'Try Again'               },
  'common.no_data':        { hi: 'कोई data नहीं',      en: 'No data found'           },
  'common.yes':            { hi: 'हाँ',                 en: 'Yes'                     },
  'common.no':             { hi: 'नहीं',               en: 'No'                      },
  'common.close':          { hi: 'बंद करें',            en: 'Close'                   },
  'common.confirm':        { hi: 'Confirm',             en: 'Confirm'                 },
  'common.renew':          { hi: 'Renew',               en: 'Renew'                   },
  'common.days':           { hi: 'दिन',                 en: 'days'                    },
  'common.all':            { hi: 'सभी',                 en: 'All'                     },
  'common.name':           { hi: 'नाम',                 en: 'Name'                    },
  'common.phone':          { hi: 'Phone',               en: 'Phone'                   },
  'common.email':          { hi: 'Email',               en: 'Email'                   },
  'common.village':        { hi: 'गाँव',                en: 'Village'                 },
  'common.note':           { hi: 'नोट',                 en: 'Note'                    },
} as const

export type TranslationKey = keyof typeof translations

/** Current active language stored in localStorage */
export function getCurrentLang(): Lang {
  return (localStorage.getItem('lang') as Lang) || 'hi'
}

/** Set active language */
export function setLang(lang: Lang): void {
  localStorage.setItem('lang', lang)
}

/** Translate a key to current language */
export function t(key: TranslationKey, lang?: Lang): string {
  const activeLang = lang || getCurrentLang()
  const entry = translations[key]
  if (!entry) return key
  return entry[activeLang] || entry['hi'] || key
}
