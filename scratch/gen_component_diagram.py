import xml.etree.ElementTree as ET

def escape_xml_attr(s: str) -> str:
    """Properly escapes text for XML attribute values (including inner HTML)."""
    s = s.replace('&', '&amp;')
    s = s.replace('<', '&lt;')
    s = s.replace('>', '&gt;')
    s = s.replace('"', '&quot;')
    s = s.replace("'", '&apos;')
    return s

def build_component_diagram():
    # Colors
    c_hdr_bg = '#0f172a'
    c_hdr_stroke = '#1e293b'
    
    # Subsystem styles
    subsystems = [
        {
            'id': 'sub_pres',
            'title': 'PRESENTATION COMPONENT TIER — Client UI Layer (React 19 & Next.js App Router)',
            'sub': 'Modular Client & Server Organisms • Tailwind CSS • Framer Motion • Realtime State',
            'x': 60, 'y': 105, 'w': 1534, 'h': 235,
            'fill': '#f0f9ff', 'stroke': '#0284c7', 'title_color': '#0369a1'
        },
        {
            'id': 'sub_logic',
            'title': 'APPLICATION SERVICES TIER — Domain Business Logic (Server Actions & Route Handlers)',
            'sub': 'Concurrent Validation • Bifurcated Routing • Multi-Worker Compression • 100% Split Escrow',
            'x': 60, 'y': 365, 'w': 1534, 'h': 260,
            'fill': '#f5f3ff', 'stroke': '#6366f1', 'title_color': '#4338ca'
        },
        {
            'id': 'sub_persist',
            'title': 'PERSISTENCE COMPONENT TIER — Data Access & Storage Layer',
            'sub': 'Prisma ORM Client • PostgreSQL 16+ Relational Engine • Multi-Worker Blob Store',
            'x': 60, 'y': 650, 'w': 940, 'h': 260,
            'fill': '#ecfdf5', 'stroke': '#059669', 'title_color': '#065f46'
        },
        {
            'id': 'sub_ext',
            'title': 'EXTERNAL SERVICES & CLOUD INTEGRATION TIER',
            'sub': 'Google Gemini 1.5 AI Pipeline • Cloudflare R2 / S3 CDN • Resend SMTP Gateway',
            'x': 1025, 'y': 650, 'w': 569, 'h': 260,
            'fill': '#fffbeb', 'stroke': '#d97706', 'title_color': '#92400e'
        }
    ]

    # Components
    components = [
        # ── Presentation Layer (y=155, h=165, w=232, gap=28) ──
        {
            'id': 'comp_roster',
            'name': 'PublicRosterCatalogue',
            'type': 'UI ORGANISM',
            'badge_color': '#0284c7',
            'x': 84, 'y': 155, 'w': 232, 'h': 165,
            'points': [
                'TalentCardGrid & FilterTabs',
                'CategoryPillSelector',
                'ProfileHeroShowcase',
                'VerifiedReviewStrip'
            ],
            'prov': ['IRosterDisplay'],
            'req': ['IAuthSession', 'IRosterQuery'],
            'fill': '#ffffff', 'stroke': '#0284c7'
        },
        {
            'id': 'comp_floating_chat',
            'name': 'FloatingChat',
            'type': 'AI CONCIERGE UI',
            'badge_color': '#0284c7',
            'x': 344, 'y': 155, 'w': 232, 'h': 165,
            'points': [
                'MarkdownStreamViewer',
                'QuickRepliesCluster',
                'ClearConversationAction',
                'ResponsiveDrawerController'
            ],
            'prov': ['IChatInteraction'],
            'req': ['IRAGConciergeService'],
            'fill': '#ffffff', 'stroke': '#0284c7'
        },
        {
            'id': 'comp_booking_card',
            'name': 'BookingIntakeCard',
            'type': '3-STEP WIDGET',
            'badge_color': '#0284c7',
            'x': 604, 'y': 155, 'w': 232, 'h': 165,
            'points': [
                'DateRangeCalendarPicker',
                'MultiDaySpanCalculator',
                'DynamicBudgetInput',
                'LiveSummaryPreview'
            ],
            'prov': ['IBookingIntake'],
            'req': ['IValidationService'],
            'fill': '#ffffff', 'stroke': '#0284c7'
        },
        {
            'id': 'comp_master_calendar',
            'name': 'MasterCalendar',
            'type': 'OPERATIONS GRID',
            'badge_color': '#0284c7',
            'x': 864, 'y': 155, 'w': 232, 'h': 165,
            'points': [
                'UniversalDrafterModal',
                '@talent Direct Autocomplete',
                '@role Broadcast Classifier',
                'AntiOverlapDateHighlighter'
            ],
            'prov': ['IScheduleView'],
            'req': ['ITaggingParserService'],
            'fill': '#ffffff', 'stroke': '#0284c7'
        },
        {
            'id': 'comp_report_reviewer',
            'name': 'ReportReviewerTable',
            'type': 'DESKTOP ORGANISM',
            'badge_color': '#0284c7',
            'x': 1124, 'y': 155, 'w': 232, 'h': 165,
            'points': [
                'DesktopGrid (min-w-1150px)',
                'ExternalProofClipboardCopy',
                'ThumbnailStrip & Lightbox',
                'Approve / Reject Modals'
            ],
            'prov': ['IReportReview'],
            'req': ['IUploadProofService'],
            'fill': '#ffffff', 'stroke': '#0284c7'
        },
        {
            'id': 'comp_tf_calculator',
            'name': 'TFCalculatorEngine',
            'type': 'FINANCE HUB UI',
            'badge_color': '#0284c7',
            'x': 1384, 'y': 155, 'w': 186, 'h': 165,
            'points': [
                'EventSelectionAutoLoader',
                '100% Split Dynamic Sliders',
                'Remainder Penny Arbiter',
                '1-Click Payout Release'
            ],
            'prov': ['ITFManagement'],
            'req': ['ISplitSettlementService'],
            'fill': '#ffffff', 'stroke': '#0284c7'
        },

        # ── Business Logic Layer (y=420, h=185, w=232, gap=28) ──
        {
            'id': 'comp_auth_guardian',
            'name': 'AuthSessionGuardian',
            'type': 'SECURITY MODULE',
            'badge_color': '#6366f1',
            'x': 84, 'y': 420, 'w': 232, 'h': 185,
            'points': [
                'NextAuth JWT Token Broker',
                '5-Role RBAC Enforcer',
                'Salted BCRYPT Hasher',
                'Session Heartbeat Guard'
            ],
            'prov': ['IAuthSession'],
            'req': ['IPersistenceStore'],
            'fill': '#ffffff', 'stroke': '#6366f1'
        },
        {
            'id': 'comp_rag_engine',
            'name': 'AIConciergeRAGEngine',
            'type': 'INTELLIGENCE CORE',
            'badge_color': '#6366f1',
            'x': 344, 'y': 420, 'w': 232, 'h': 185,
            'points': [
                'Contextual Prompt Assembler',
                'Roster Vector Extractor',
                'Streaming Chunk Multiplexer',
                'Intake Form Synthesizer'
            ],
            'prov': ['IRAGConciergeService'],
            'req': ['IGeminiAPI', 'IPersistenceStore'],
            'fill': '#ffffff', 'stroke': '#6366f1'
        },
        {
            'id': 'comp_validation_mod',
            'name': 'ConcurrentValidation',
            'type': 'ARBITRATION ENGINE',
            'badge_color': '#6366f1',
            'x': 604, 'y': 420, 'w': 232, 'h': 185,
            'points': [
                'Anti-Double Booking Guard',
                'Multi-Date Conflict Detector',
                'Realtime Availability Indexer',
                'Atomic Slot Reservation'
            ],
            'prov': ['IValidationService'],
            'req': ['IPersistenceStore'],
            'fill': '#ffffff', 'stroke': '#6366f1'
        },
        {
            'id': 'comp_tagging_parser',
            'name': 'BifurcatedTagParser',
            'type': 'EVENT ROUTER',
            'badge_color': '#6366f1',
            'x': 864, 'y': 420, 'w': 232, 'h': 185,
            'points': [
                'Direct @talent Extractor',
                'Open @role Bidding Router',
                'Event State Machine Guard',
                'Notification Fan-Out Pipeline'
            ],
            'prov': ['ITaggingParserService'],
            'req': ['IPersistenceStore', 'INotificationService'],
            'fill': '#ffffff', 'stroke': '#6366f1'
        },
        {
            'id': 'comp_upload_engine',
            'name': 'MultiWorkerUpload',
            'type': 'PIPELINE ENGINE',
            'badge_color': '#6366f1',
            'x': 1124, 'y': 420, 'w': 232, 'h': 185,
            'points': [
                'Worker 1: Native API (<250ms)',
                'Worker 2: Cloud CDN Fallback',
                'Worker 3: Inline WebP Engine',
                'Proof Link Whitelist Check'
            ],
            'prov': ['IUploadProofService'],
            'req': ['IMediaStore', 'IPersistenceStore'],
            'fill': '#ffffff', 'stroke': '#6366f1'
        },
        {
            'id': 'comp_split_engine',
            'name': 'SplitAllocationEngine',
            'type': 'FINANCIAL MATH',
            'badge_color': '#6366f1',
            'x': 1384, 'y': 420, 'w': 186, 'h': 185,
            'points': [
                '20% Agency Cut Isolation',
                '80% Net Pool Proportioner',
                'Strict Check: Σ Split = 100%',
                'READY_TO_CLAIM Escrow Lock'
            ],
            'prov': ['ISplitSettlementService'],
            'req': ['IPersistenceStore'],
            'fill': '#ffffff', 'stroke': '#6366f1'
        },

        # ── Persistence Tier (y=705, h=185, w=275, gap=25) ──
        {
            'id': 'comp_prisma_orm',
            'name': 'PrismaORMClient',
            'type': 'DATA BROKER',
            'badge_color': '#059669',
            'x': 84, 'y': 705, 'w': 275, 'h': 185,
            'points': [
                'Type-Safe Model Client',
                'PostgreSQL Connection Pool',
                'Atomic $transaction Engine',
                'Cascade Deletion Safeguards'
            ],
            'prov': ['IPersistenceStore'],
            'req': ['ISQLDatabaseConnection'],
            'fill': '#ffffff', 'stroke': '#059669'
        },
        {
            'id': 'comp_postgres_db',
            'name': 'PostgreSQLRelationalDB',
            'type': 'PRIMARY DATABASE',
            'badge_color': '#059669',
            'x': 384, 'y': 705, 'w': 285, 'h': 185,
            'points': [
                'PostgreSQL 16+ Engine (:5432)',
                '18 Production Relational Tables',
                'B-Tree Performance Indexes',
                'Foreign Key Constraints'
            ],
            'prov': ['ISQLDatabaseConnection'],
            'req': [],
            'fill': '#ffffff', 'stroke': '#059669'
        },
        {
            'id': 'comp_blob_storage',
            'name': 'MediaStorageProvider',
            'type': 'FILE STORAGE',
            'badge_color': '#059669',
            'x': 694, 'y': 705, 'w': 280, 'h': 185,
            'points': [
                'Local Path (/public/uploads)',
                'WebP Compressed Blob Store',
                'MIME & Security Check',
                'Static Cache-Control Engine'
            ],
            'prov': ['IMediaStore'],
            'req': [],
            'fill': '#ffffff', 'stroke': '#059669'
        },

        # ── External Services Tier (y=705, h=185, w=250, gap=25) ──
        {
            'id': 'comp_gemini_api',
            'name': 'Gemini1.5AIProvider',
            'type': 'EXTERNAL COGNITION',
            'badge_color': '#d97706',
            'x': 1045, 'y': 705, 'w': 250, 'h': 185,
            'points': [
                'gemini-1.5-flash Endpoint',
                'Generative Language REST API',
                'Dynamic RAG Context Ingest',
                'Server-Sent Events (SSE)'
            ],
            'prov': ['IGeminiAPI'],
            'req': [],
            'fill': '#ffffff', 'stroke': '#d97706'
        },
        {
            'id': 'comp_cdn_smtp',
            'name': 'CloudGatewayServices',
            'type': 'EXTERNAL INFRA',
            'badge_color': '#d97706',
            'x': 1320, 'y': 705, 'w': 250, 'h': 185,
            'points': [
                'Cloudflare R2 / S3 CDN Fallback',
                'Resend SMTP Email Engine',
                'Edge CDN Geodistribution',
                'Webhook Event Relay'
            ],
            'prov': ['INotificationService', 'ICDNProvider'],
            'req': [],
            'fill': '#ffffff', 'stroke': '#d97706'
        }
    ]

    # Connectors
    connectors = [
        # Presentation -> Business Logic (Straight Vertical / Orthogonal)
        {
            'id': 'c_roster_auth',
            'src': 'comp_roster', 'dst': 'comp_auth_guardian',
            'label': '«use» IAuthSession',
            'color': '#0284c7', 'style': 'solid',
            'exit': [0.5, 1], 'entry': [0.5, 0]
        },
        {
            'id': 'c_chat_rag',
            'src': 'comp_floating_chat', 'dst': 'comp_rag_engine',
            'label': '«use» IRAGConcierge',
            'color': '#0284c7', 'style': 'solid',
            'exit': [0.5, 1], 'entry': [0.5, 0]
        },
        {
            'id': 'c_booking_val',
            'src': 'comp_booking_card', 'dst': 'comp_validation_mod',
            'label': '«use» IValidation',
            'color': '#0284c7', 'style': 'solid',
            'exit': [0.5, 1], 'entry': [0.5, 0]
        },
        {
            'id': 'c_cal_tag',
            'src': 'comp_master_calendar', 'dst': 'comp_tagging_parser',
            'label': '«use» ITaggingParser',
            'color': '#0284c7', 'style': 'solid',
            'exit': [0.5, 1], 'entry': [0.5, 0]
        },
        {
            'id': 'c_rep_upload',
            'src': 'comp_report_reviewer', 'dst': 'comp_upload_engine',
            'label': '«use» IUploadProof',
            'color': '#0284c7', 'style': 'solid',
            'exit': [0.5, 1], 'entry': [0.5, 0]
        },
        {
            'id': 'c_calc_split',
            'src': 'comp_tf_calculator', 'dst': 'comp_split_engine',
            'label': '«use» ISplitSettlement',
            'color': '#0284c7', 'style': 'solid',
            'exit': [0.5, 1], 'entry': [0.5, 0]
        },

        # Business Logic -> Persistence Layer (comp_prisma_orm)
        {
            'id': 'c_auth_prisma',
            'src': 'comp_auth_guardian', 'dst': 'comp_prisma_orm',
            'label': '«verify»',
            'color': '#6366f1', 'style': 'dashed',
            'exit': [0.5, 1], 'entry': [0.3, 0]
        },
        {
            'id': 'c_rag_prisma',
            'src': 'comp_rag_engine', 'dst': 'comp_prisma_orm',
            'label': '«query»',
            'color': '#6366f1', 'style': 'dashed',
            'exit': [0.3, 1], 'entry': [0.7, 0]
        },
        {
            'id': 'c_val_prisma',
            'src': 'comp_validation_mod', 'dst': 'comp_prisma_orm',
            'label': '«lock slot»',
            'color': '#6366f1', 'style': 'dashed',
            'exit': [0.2, 1], 'entry': [0.9, 0]
        },
        {
            'id': 'c_tag_prisma',
            'src': 'comp_tagging_parser', 'dst': 'comp_prisma_orm',
            'label': '«save event»',
            'color': '#6366f1', 'style': 'dashed',
            'exit': [0.2, 1], 'entry': [0.95, 0.2]
        },
        {
            'id': 'c_split_prisma',
            'src': 'comp_split_engine', 'dst': 'comp_prisma_orm',
            'label': '«transact ledger»',
            'color': '#6366f1', 'style': 'dashed',
            'exit': [0.2, 1], 'entry': [1, 0.5]
        },

        # Upload Engine -> Blob Storage & Cloud CDN
        {
            'id': 'c_upload_blob',
            'src': 'comp_upload_engine', 'dst': 'comp_blob_storage',
            'label': '«write WebP»',
            'color': '#6366f1', 'style': 'solid',
            'exit': [0.3, 1], 'entry': [0.7, 0]
        },
        {
            'id': 'c_upload_cdn',
            'src': 'comp_upload_engine', 'dst': 'comp_cdn_smtp',
            'label': '«sync CDN»',
            'color': '#6366f1', 'style': 'dashed',
            'exit': [0.8, 1], 'entry': [0.3, 0]
        },

        # AI Concierge -> External Gemini API
        {
            'id': 'c_rag_gemini',
            'src': 'comp_rag_engine', 'dst': 'comp_gemini_api',
            'label': 'HTTPS / TLS 1.3 Streaming',
            'color': '#d97706', 'style': 'solid',
            'exit': [0.8, 1], 'entry': [0.3, 0]
        },

        # Tagging Parser -> External SMTP
        {
            'id': 'c_tag_smtp',
            'src': 'comp_tagging_parser', 'dst': 'comp_cdn_smtp',
            'label': '«dispatch alerts»',
            'color': '#d97706', 'style': 'dashed',
            'exit': [0.7, 1], 'entry': [0.7, 0]
        },

        # Prisma ORM -> PostgreSQL Database (TCP/IP 5432)
        {
            'id': 'c_prisma_postgres',
            'src': 'comp_prisma_orm', 'dst': 'comp_postgres_db',
            'label': 'TCP/IP :5432 Pool',
            'color': '#059669', 'style': 'solid',
            'exit': [1, 0.5], 'entry': [0, 0.5]
        }
    ]

    xml = ['<mxGraphModel dx="1600" dy="1100" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1654" pageHeight="1169" background="#ffffff">']
    xml.append('  <root>')
    xml.append('    <mxCell id="0" />')
    xml.append('    <mxCell id="1" parent="0" />')

    # Header Bar
    xml.append(f'    <mxCell id="hdr_bg" value="" style="rounded=1;arcSize=4;fillColor={c_hdr_bg};strokeColor={c_hdr_stroke};shadow=1;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="60" y="20" width="1534" height="70" as="geometry" />')
    xml.append('    </mxCell>')
    xml.append('    <mxCell id="hdr_title" value="ALM T.A.L.E.N.T. — UML Component Architecture Diagram" style="text;html=1;align=left;verticalAlign=middle;fontSize=20;fontStyle=1;fontColor=#ffffff;spacingLeft=20;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="70" y="27" width="950" height="32" as="geometry" />')
    xml.append('    </mxCell>')
    xml.append('    <mxCell id="hdr_sub" value="Three-Tier Subsystem Wiring: Presentation UI Organisms, Business Logic Services, Persistence Broker &amp;amp; External Cloud Integrations" style="text;html=1;align=left;verticalAlign=middle;fontSize=12;fontColor=#94a3b8;spacingLeft=20;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="70" y="55" width="1100" height="24" as="geometry" />')
    xml.append('    </mxCell>')
    xml.append('    <mxCell id="hdr_badge" value="UML 2.5 COMPONENT MODEL" style="rounded=1;arcSize=20;fillColor=#3b82f6;strokeColor=none;fontSize=11;fontStyle=1;fontColor=#ffffff;align=center;verticalAlign=middle;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="1350" y="38" width="220" height="32" as="geometry" />')
    xml.append('    </mxCell>')

    # Subsystem Containers (Swimlanes / Packages)
    for sub in subsystems:
        sid = sub['id']
        sx, sy, sw, sh = sub['x'], sub['y'], sub['w'], sub['h']
        sfill, sstroke = sub['fill'], sub['stroke']
        stitle, ssub = sub['title'], sub['sub']
        
        # Outer boundary box
        xml.append(f'    <mxCell id="{sid}" value="" style="swimlane;startSize=40;fillColor={sfill};strokeColor={sstroke};strokeWidth=2;rounded=1;arcSize=4;shadow=1;collapsible=0;html=1;" vertex="1" parent="1">')
        xml.append(f'      <mxGeometry x="{sx}" y="{sy}" width="{sw}" height="{sh}" as="geometry" />')
        xml.append('    </mxCell>')
        
        # Subsystem Header Title inside swimlane
        xml.append(f'    <mxCell id="{sid}_title" value="&lt;b style=&apos;font-size:13px;color:#0f172a;&apos;&gt;{escape_xml_attr(stitle)}&lt;/b&gt;&lt;br/&gt;&lt;span style=&apos;font-size:10px;color:#64748b;&apos;&gt;{escape_xml_attr(ssub)}&lt;/span&gt;" style="text;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=10;html=1;" vertex="1" parent="{sid}">')
        xml.append(f'      <mxGeometry x="10" y="0" width="{sw - 20}" height="40" as="geometry" />')
        xml.append('    </mxCell>')

    # Component Cards
    for comp in components:
        cid = comp['id']
        cx, cy, cw, ch = comp['x'], comp['y'], comp['w'], comp['h']
        cname, ctype = comp['name'], comp['type']
        badge_col = comp['badge_color']
        cstroke = comp['stroke']
        
        # Component Box (UML component style with distinct header)
        xml.append(f'    <mxCell id="{cid}" value="" style="rounded=1;arcSize=6;fillColor=#ffffff;strokeColor={cstroke};strokeWidth=2;shadow=1;html=1;" vertex="1" parent="1">')
        xml.append(f'      <mxGeometry x="{cx}" y="{cy}" width="{cw}" height="{ch}" as="geometry" />')
        xml.append('    </mxCell>')
        
        # Component Header Bar
        xml.append(f'    <mxCell id="{cid}_hdr" value="" style="rounded=1;arcSize=8;fillColor={badge_col};strokeColor=none;" vertex="1" parent="{cid}">')
        xml.append(f'      <mxGeometry x="0" y="0" width="{cw}" height="32" as="geometry" />')
        xml.append('    </mxCell>')
        
        # Component Title & Stereotype
        xml.append(f'    <mxCell id="{cid}_txt" value="&lt;span style=&apos;font-size:9px;color:#cbd5e1;letter-spacing:1px;&apos;&gt;&amp;laquo;component&amp;raquo; {escape_xml_attr(ctype)}&lt;/span&gt;&lt;br/&gt;&lt;b style=&apos;font-size:12px;color:#ffffff;&apos;&gt;{escape_xml_attr(cname)}&lt;/b&gt;" style="text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;html=1;" vertex="1" parent="{cid}_hdr">')
        xml.append(f'      <mxGeometry x="0" y="0" width="{cw}" height="32" as="geometry" />')
        xml.append('    </mxCell>')
        
        # Internal points / classes
        bullet_html = "".join([f"&amp;bull; {escape_xml_attr(p)}&lt;br/&gt;" for p in comp['points']])
        xml.append(f'    <mxCell id="{cid}_body" value="&lt;div style=&apos;font-size:10px;color:#334155;line-height:1.4;&apos;&gt;{bullet_html}&lt;/div&gt;" style="text;strokeColor=none;fillColor=none;align=left;verticalAlign=top;spacingLeft=8;spacingTop=6;spacingRight=6;html=1;" vertex="1" parent="{cid}">')
        xml.append(f'      <mxGeometry x="0" y="34" width="{cw}" height="80" as="geometry" />')
        xml.append('    </mxCell>')
        
        # Provided / Required Interfaces footer inside component
        prov_text = ", ".join(comp['prov']) if comp['prov'] else "None"
        req_text = ", ".join(comp['req']) if comp['req'] else "None"
        intf_html = f"&lt;b style=&apos;color:#059669;&apos;&gt;Prov:&lt;/b&gt; {escape_xml_attr(prov_text)}&lt;br/&gt;&lt;b style=&apos;color:#d97706;&apos;&gt;Req:&lt;/b&gt; {escape_xml_attr(req_text)}"
        xml.append(f'    <mxCell id="{cid}_intf" value="&lt;div style=&apos;font-size:9px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:2px;&apos;&gt;{intf_html}&lt;/div&gt;" style="text;strokeColor=none;fillColor=#f8fafc;align=left;verticalAlign=middle;spacingLeft=8;spacingRight=6;rounded=1;arcSize=4;html=1;" vertex="1" parent="{cid}">')
        xml.append(f'      <mxGeometry x="2" y="{ch - 48}" width="{cw - 4}" height="44" as="geometry" />')
        xml.append('    </mxCell>')

    # Connectors
    for conn in connectors:
        cnid = conn['id']
        src = conn['src']
        dst = conn['dst']
        label = escape_xml_attr(conn['label'])
        col = conn['color']
        dash = 'dashed=1;' if conn['style'] == 'dashed' else ''
        ex, ey = conn['exit']
        enx, eny = conn['entry']
        
        edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor={col};strokeWidth=2;fontColor={col};fontSize=9;fontStyle=1;{dash}exitX={ex};exitY={ey};exitDx=0;exitDy=0;entryX={enx};entryY={eny};entryDx=0;entryDy=0;"
        xml.append(f'    <mxCell id="{cnid}" value="{label}" style="{edge_style}" edge="1" parent="1" source="{src}" target="{dst}">')
        xml.append('      <mxGeometry relative="1" as="geometry" />')
        xml.append('    </mxCell>')

    # Footer Architecture Bar
    xml.append('    <mxCell id="ftr_bg" value="" style="rounded=1;arcSize=4;fillColor=#0f172a;strokeColor=#1e293b;shadow=1;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="60" y="935" width="1534" height="65" as="geometry" />')
    xml.append('    </mxCell>')
    xml.append('    <mxCell id="ftr_txt" value="&lt;b style=&apos;color:#38bdf8;font-size:12px;&apos;&gt;UML COMPONENT DESIGN GUARANTEES:&lt;/b&gt; &lt;span style=&apos;color:#cbd5e1;font-size:11px;&apos;&gt;&amp;bull; &lt;b&gt;Strict Layer Separation&lt;/b&gt;: Presentation organisms communicate exclusively through Server Actions &amp;amp; Route Handlers &amp;bull; &lt;b&gt;End-to-End Type Safety&lt;/b&gt;: Enforced via TypeScript and Prisma ORM Client &amp;bull; &lt;b&gt;Transactional Integrity&lt;/b&gt;: Escrow settlements and concurrent date slot locks execute in atomic PostgreSQL transactions &amp;bull; &lt;b&gt;Graceful Fallback&lt;/b&gt;: Multi-worker media pipeline falls back across local WebP, direct API, and cloud CDN storage.&lt;/span&gt;" style="text;html=1;align=left;verticalAlign=middle;spacingLeft=16;spacingRight=16;whiteSpace=wrap;" vertex="1" parent="ftr_bg">')
    xml.append('      <mxGeometry x="0" y="0" width="1534" height="65" as="geometry" />')
    xml.append('    </mxCell>')

    xml.append('  </root>')
    xml.append('</mxGraphModel>')

    content = "\n".join(xml)
    full_xml = f'<mxfile host="app.diagrams.net">\n  <diagram id="UMLComponentDiagram" name="UML Component Diagram">\n    {content}\n  </diagram>\n</mxfile>'
    return full_xml, content

if __name__ == '__main__':
    full_xml, model_only = build_component_diagram()
    
    # Validate with ET
    ET.fromstring(full_xml)
    print("Full XML is 100% valid XML!")
    
    with open('uml_component_diagram_drawio.xml', 'w', encoding='utf-8') as f:
        f.write(full_xml)
    print("Saved uml_component_diagram_drawio.xml")

    with open('uml_component_diagram_model_only.xml', 'w', encoding='utf-8') as f:
        f.write(model_only)
    print("Saved uml_component_diagram_model_only.xml")

