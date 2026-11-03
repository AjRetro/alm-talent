import xml.etree.ElementTree as ET

def escape_xml_attr(s: str) -> str:
    s = s.replace('\n', '<br/>')
    s = s.replace('&', '&amp;')
    s = s.replace('<', '&lt;')
    s = s.replace('>', '&gt;')
    s = s.replace('"', '&quot;')
    s = s.replace("'", '&apos;')
    return s

def build_physical_schema_diagram():
    themes = {
        'auth': {
            'header_fill': '#1e293b', 'header_stroke': '#0f172a', 'header_font': '#f8fafc',
            'body_fill': '#f8fafc', 'border': '#64748b', 'badge_fill': '#3b82f6'
        },
        'talent': {
            'header_fill': '#312e81', 'header_stroke': '#1e1b4b', 'header_font': '#f8fafc',
            'body_fill': '#f5f3ff', 'border': '#818cf8', 'badge_fill': '#6366f1'
        },
        'events': {
            'header_fill': '#0c4a6e', 'header_stroke': '#082f49', 'header_font': '#f8fafc',
            'body_fill': '#f0f9ff', 'border': '#38bdf8', 'badge_fill': '#0284c7'
        },
        'contracts': {
            'header_fill': '#78350f', 'header_stroke': '#451a03', 'header_font': '#f8fafc',
            'body_fill': '#fffbeb', 'border': '#f59e0b', 'badge_fill': '#d97706'
        },
        'proof': {
            'header_fill': '#134e4a', 'header_stroke': '#042f2e', 'header_font': '#f8fafc',
            'body_fill': '#f0fdfa', 'border': '#2dd4bf', 'badge_fill': '#0d9488'
        },
        'finance': {
            'header_fill': '#064e3b', 'header_stroke': '#022c22', 'header_font': '#f8fafc',
            'body_fill': '#ecfdf5', 'border': '#34d399', 'badge_fill': '#059669'
        },
        'comms': {
            'header_fill': '#881337', 'header_stroke': '#4c0519', 'header_font': '#f8fafc',
            'body_fill': '#fff1f2', 'border': '#fb7185', 'badge_fill': '#e11d48'
        },
        'roles': {
            'header_fill': '#581c87', 'header_stroke': '#3b0764', 'header_font': '#f8fafc',
            'body_fill': '#faf5ff', 'border': '#c084fc', 'badge_fill': '#9333ea'
        }
    }

    tables = [
        {
            'id': 'pt_user',
            'name': 'public."User"',
            'sub': 'Root Identity & Authentication Entity',
            'theme': 'auth',
            'x': 80, 'y': 140, 'w': 310, 'h': 340,
            'cols': [
                ('PK', 'id', 'VARCHAR(36)', 'NOT NULL DEFAULT cuid()'),
                ('UQ', 'email', 'VARCHAR(255)', 'NOT NULL UNIQUE'),
                ('  ', 'name', 'VARCHAR(255)', 'NOT NULL'),
                ('  ', 'passwordHash', 'TEXT', 'NULL (Bcrypt Salted)'),
                ('  ', 'image', 'TEXT', 'NULL (Avatar URL)'),
                ('  ', 'role', 'VARCHAR(32)', 'NOT NULL DEFAULT \'CLIENT\''),
                ('  ', 'isVerified', 'BOOLEAN', 'NOT NULL DEFAULT FALSE'),
                ('  ', 'organization', 'VARCHAR(255)', 'NULL'),
                ('  ', 'lifetimeSpend', 'DOUBLE PRECISION', 'NOT NULL DEFAULT 0.0'),
                ('  ', 'createdAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()'),
                ('  ', 'updatedAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()')
            ],
            'idx': 'INDEX idx_user_email ON "User"(email)'
        },
        {
            'id': 'pt_talent',
            'name': 'public."Talent"',
            'sub': 'Talent Profile Extension (1:1 with User)',
            'theme': 'talent',
            'x': 550, 'y': 140, 'w': 320, 'h': 340,
            'cols': [
                ('PK', 'id', 'VARCHAR(36)', 'NOT NULL DEFAULT cuid()'),
                ('FK, UQ', 'userId', 'VARCHAR(36)', 'NOT NULL REFERENCES "User"(id) [CASCADE]'),
                ('  ', 'category', 'VARCHAR(64)', 'NOT NULL (Models, Hosts, etc.)'),
                ('  ', 'bio', 'TEXT', 'NULL (Experience dossier)'),
                ('  ', 'baseRate', 'DOUBLE PRECISION', 'NOT NULL DEFAULT 0.0'),
                ('  ', 'rating', 'DOUBLE PRECISION', 'NOT NULL DEFAULT 5.0'),
                ('  ', 'reviewsCount', 'INTEGER', 'NOT NULL DEFAULT 0'),
                ('  ', 'portfolio', 'TEXT', 'NULL (Drive / External link)'),
                ('  ', 'createdAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()'),
                ('  ', 'updatedAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()')
            ],
            'idx': 'UNIQUE INDEX idx_talent_userId ON "Talent"(userId)'
        },
        {
            'id': 'pt_review',
            'name': 'public."Review"',
            'sub': 'Client Evaluation & Star Ratings',
            'theme': 'comms',
            'x': 1020, 'y': 140, 'w': 280, 'h': 240,
            'cols': [
                ('PK', 'id', 'VARCHAR(36)', 'NOT NULL DEFAULT cuid()'),
                ('FK', 'authorId', 'VARCHAR(36)', 'NOT NULL REFERENCES "User"(id) [CASCADE]'),
                ('FK', 'talentId', 'VARCHAR(36)', 'NOT NULL REFERENCES "Talent"(id) [CASCADE]'),
                ('  ', 'rating', 'SMALLINT', 'NOT NULL CHECK (rating BETWEEN 1 AND 5)'),
                ('  ', 'text', 'TEXT', 'NOT NULL (Client feedback text)'),
                ('  ', 'createdAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()')
            ],
            'idx': 'INDEX idx_review_talent ON "Review"(talentId)'
        },
        {
            'id': 'pt_chatroom',
            'name': 'public."ChatRoom"',
            'sub': 'Encrypted 1-on-1 Comms Nexus',
            'theme': 'comms',
            'x': 80, 'y': 530, 'w': 280, 'h': 240,
            'cols': [
                ('PK', 'id', 'VARCHAR(36)', 'NOT NULL DEFAULT cuid()'),
                ('FK', 'clientId', 'VARCHAR(36)', 'NOT NULL REFERENCES "User"(id) [CASCADE]'),
                ('FK', 'talentId', 'VARCHAR(36)', 'NOT NULL REFERENCES "Talent"(id) [CASCADE]'),
                ('  ', 'createdAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()'),
                ('  ', 'updatedAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()')
            ],
            'idx': 'INDEX idx_chat_client_talent ON "ChatRoom"(clientId, talentId)'
        },
        {
            'id': 'pt_booking',
            'name': 'public."Booking"',
            'sub': 'Direct Booking Contract Nexus',
            'theme': 'contracts',
            'x': 410, 'y': 530, 'w': 300, 'h': 280,
            'cols': [
                ('PK', 'id', 'VARCHAR(36)', 'NOT NULL DEFAULT cuid()'),
                ('FK', 'clientId', 'VARCHAR(36)', 'NOT NULL REFERENCES "User"(id) [CASCADE]'),
                ('FK', 'talentId', 'VARCHAR(36)', 'NOT NULL REFERENCES "Talent"(id) [CASCADE]'),
                ('FK', 'eventId', 'VARCHAR(36)', 'NULL REFERENCES "Event"(id) [SET NULL]'),
                ('  ', 'date', 'TIMESTAMPTZ', 'NOT NULL (Scheduled gig date)'),
                ('  ', 'location', 'TEXT', 'NULL (Venue address)'),
                ('  ', 'status', 'VARCHAR(32)', 'NOT NULL DEFAULT \'CONFIRMED\''),
                ('  ', 'createdAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()'),
                ('  ', 'updatedAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()')
            ],
            'idx': 'INDEX idx_booking_talent_date ON "Booking"(talentId, date)'
        },
        {
            'id': 'pt_event',
            'name': 'public."Event"',
            'sub': 'Master Production Logistics Ledger',
            'theme': 'events',
            'x': 760, 'y': 530, 'w': 290, 'h': 280,
            'cols': [
                ('PK', 'id', 'VARCHAR(36)', 'NOT NULL DEFAULT cuid()'),
                ('FK', 'createdBy', 'VARCHAR(36)', 'NOT NULL REFERENCES "User"(id) [CASCADE]'),
                ('  ', 'name', 'VARCHAR(255)', 'NOT NULL (Event production title)'),
                ('  ', 'location', 'TEXT', 'NULL (Venue / City)'),
                ('  ', 'date', 'TIMESTAMPTZ', 'NOT NULL (Call-time / Date)'),
                ('  ', 'status', 'VARCHAR(32)', 'NOT NULL DEFAULT \'CONFIRMED\''),
                ('  ', 'details', 'TEXT', 'NULL (Event brief & riders)'),
                ('  ', 'createdAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()'),
                ('  ', 'updatedAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()')
            ],
            'idx': 'INDEX idx_event_date_status ON "Event"(date, status)'
        },
        {
            'id': 'pt_eventtag',
            'name': 'public."EventTag"',
            'sub': 'Broadcast Role & Direct Talent Tags',
            'theme': 'events',
            'x': 1090, 'y': 480, 'w': 250, 'h': 210,
            'cols': [
                ('PK', 'id', 'VARCHAR(36)', 'NOT NULL DEFAULT cuid()'),
                ('FK', 'eventId', 'VARCHAR(36)', 'NOT NULL REFERENCES "Event"(id) [CASCADE]'),
                ('  ', 'label', 'VARCHAR(64)', 'NOT NULL (@role or @talent)'),
                ('  ', 'type', 'VARCHAR(32)', 'NOT NULL (ROLE / TALENT)')
            ],
            'idx': 'INDEX idx_eventtag_event ON "EventTag"(eventId)'
        },
        {
            'id': 'pt_bid',
            'name': 'public."Bid"',
            'sub': 'Talent Role Expressions of Interest',
            'theme': 'roles',
            'x': 1090, 'y': 720, 'w': 250, 'h': 240,
            'cols': [
                ('PK', 'id', 'VARCHAR(36)', 'NOT NULL DEFAULT cuid()'),
                ('FK', 'eventId', 'VARCHAR(36)', 'NOT NULL REFERENCES "Event"(id) [CASCADE]'),
                ('FK', 'talentId', 'VARCHAR(36)', 'NOT NULL REFERENCES "Talent"(id) [CASCADE]'),
                ('  ', 'role', 'VARCHAR(64)', 'NOT NULL (Target role)'),
                ('  ', 'status', 'VARCHAR(32)', 'NOT NULL DEFAULT \'PENDING\''),
                ('  ', 'createdAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()')
            ],
            'idx': 'INDEX idx_bid_event_status ON "Bid"(eventId, status)'
        },
        {
            'id': 'pt_deliverable',
            'name': 'public."Deliverable"',
            'sub': 'Proof of Performance (Clearing Entity)',
            'theme': 'proof',
            'x': 360, 'y': 860, 'w': 330, 'h': 300,
            'cols': [
                ('PK', 'id', 'VARCHAR(36)', 'NOT NULL DEFAULT cuid()'),
                ('FK', 'eventId', 'VARCHAR(36)', 'NOT NULL REFERENCES "Event"(id) [CASCADE]'),
                ('FK', 'talentId', 'VARCHAR(36)', 'NOT NULL REFERENCES "Talent"(id) [CASCADE]'),
                ('  ', 'link', 'TEXT', 'NULL (Drive / Media proof URL)'),
                ('  ', 'attachments', 'TEXT[]', 'NOT NULL DEFAULT ARRAY[]::TEXT[]'),
                ('  ', 'status', 'VARCHAR(32)', 'NOT NULL DEFAULT \'AWAITING_DATA\''),
                ('  ', 'feedback', 'TEXT', 'NULL (Admin rejection/correction note)'),
                ('  ', 'isFeatured', 'BOOLEAN', 'NOT NULL DEFAULT FALSE'),
                ('  ', 'submittedAt', 'TIMESTAMPTZ', 'NOT NULL DEFAULT NOW()'),
                ('  ', 'reviewedAt', 'TIMESTAMPTZ', 'NULL (Clearance timestamp)')
            ],
            'idx': 'INDEX idx_deliv_event_status ON "Deliverable"(eventId, status)'
        },
        {
            'id': 'pt_ledger',
            'name': 'public."Ledger"',
            'sub': 'Escrow Accounting & TF Allocation Ledger',
            'theme': 'finance',
            'x': 740, 'y': 860, 'w': 320, 'h': 300,
            'cols': [
                ('PK', 'id', 'VARCHAR(36)', 'NOT NULL DEFAULT cuid()'),
                ('FK', 'eventId', 'VARCHAR(36)', 'NOT NULL REFERENCES "Event"(id) [CASCADE]'),
                ('FK', 'talentId', 'VARCHAR(36)', 'NOT NULL REFERENCES "Talent"(id) [CASCADE]'),
                ('  ', 'grossAmount', 'DOUBLE PRECISION', 'NOT NULL (Total billing PHP)'),
                ('  ', 'agencyPercent', 'DOUBLE PRECISION', 'NOT NULL DEFAULT 20.0'),
                ('  ', 'agencyAmount', 'DOUBLE PRECISION', 'NOT NULL (Gross * cut %)'),
                ('  ', 'netPool', 'DOUBLE PRECISION', 'NOT NULL (Gross - Agency)'),
                ('  ', 'talentShare', 'DOUBLE PRECISION', 'NOT NULL (Split allocation %)'),
                ('  ', 'talentPayout', 'DOUBLE PRECISION', 'NOT NULL (NetPool * Share)'),
                ('  ', 'status', 'VARCHAR(32)', 'NOT NULL DEFAULT \'PROCESSING\'')
            ],
            'idx': 'INDEX idx_ledger_talent_status ON "Ledger"(talentId, status)'
        }
    ]

    # Explicit Relationships with column-to-column connections and crystal clear cardinality badges
    relationships = [
        # 1:1 ONE-TO-ONE: User -> Talent
        ('fkr_user_talent', 'pt_user_c0', 'pt_talent_c1', '1', '1', '1 : 1 (One-to-One)\nUser.id <-> Talent.userId [UNIQUE, CASCADE]', 'strokeColor=#6366f1;strokeWidth=2.5;fontStyle=1;'),

        # 1:N ONE-TO-MANY: User -> Event
        ('fkr_user_event', 'pt_user_c0', 'pt_event_c1', '1', '0..N', '1 : N (One-to-Many)\nUser.id -> Event.createdBy', 'strokeColor=#0284c7;strokeWidth=2;'),

        # 1:N ONE-TO-MANY: User -> Booking
        ('fkr_user_booking', 'pt_user_c0', 'pt_booking_c1', '1', '0..N', '1 : N (One-to-Many)\nUser.id -> Booking.clientId', 'strokeColor=#d97706;strokeWidth=2;'),

        # 1:N ONE-TO-MANY: User -> ChatRoom
        ('fkr_user_chat', 'pt_user_c0', 'pt_chatroom_c1', '1', '0..N', '1 : N\nUser -> Chat.clientId', 'strokeColor=#e11d48;strokeWidth=1.5;'),

        # 1:N ONE-TO-MANY: User -> Review
        ('fkr_user_review', 'pt_user_c0', 'pt_review_c1', '1', '0..N', '1 : N\nUser -> Review.authorId', 'strokeColor=#e11d48;strokeWidth=1.5;'),

        # 1:N ONE-TO-MANY: Talent -> Booking
        ('fkr_talent_booking', 'pt_talent_c0', 'pt_booking_c2', '1', '0..N', '1 : N (One-to-Many)\nTalent.id -> Booking.talentId', 'strokeColor=#d97706;strokeWidth=2;'),

        # 1:N ONE-TO-MANY: Talent -> ChatRoom
        ('fkr_talent_chat', 'pt_talent_c0', 'pt_chatroom_c2', '1', '0..N', '1 : N\nTalent -> Chat.talentId', 'strokeColor=#e11d48;strokeWidth=1.5;dashed=1;'),

        # 1:N ONE-TO-MANY: Talent -> Review
        ('fkr_talent_review', 'pt_talent_c0', 'pt_review_c2', '1', '0..N', '1 : N\nTalent -> Review.talentId', 'strokeColor=#e11d48;strokeWidth=1.5;'),

        # 1:N ONE-TO-MANY: Talent -> Bid
        ('fkr_talent_bid', 'pt_talent_c0', 'pt_bid_c2', '1', '0..N', '1 : N\nTalent -> Bid.talentId', 'strokeColor=#9333ea;strokeWidth=1.5;'),

        # 1:N ONE-TO-MANY: Talent -> Deliverable
        ('fkr_talent_deliv', 'pt_talent_c0', 'pt_deliverable_c2', '1', '0..N', '1 : N (One-to-Many)\nTalent.id -> Deliverable.talentId', 'strokeColor=#0d9488;strokeWidth=2;'),

        # 1:N ONE-TO-MANY: Talent -> Ledger
        ('fkr_talent_ledger', 'pt_talent_c0', 'pt_ledger_c2', '1', '0..N', '1 : N (One-to-Many)\nTalent.id -> Ledger.talentId', 'strokeColor=#059669;strokeWidth=2;'),

        # 0..1:N OPTIONAL: Event -> Booking
        ('fkr_event_booking', 'pt_event_c0', 'pt_booking_c3', '0..1', '0..N', '0..1 : N (Optional)\nEvent.id -> Booking.eventId', 'strokeColor=#d97706;strokeWidth=1.5;dashed=1;'),

        # 1:N ONE-TO-MANY: Event -> EventTag
        ('fkr_event_tag', 'pt_event_c0', 'pt_eventtag_c1', '1', '0..N', '1 : N\nEvent -> EventTag.eventId', 'strokeColor=#0284c7;strokeWidth=1.5;'),

        # 1:N ONE-TO-MANY: Event -> Bid
        ('fkr_event_bid', 'pt_event_c0', 'pt_bid_c1', '1', '0..N', '1 : N\nEvent -> Bid.eventId', 'strokeColor=#9333ea;strokeWidth=1.5;'),

        # 1:N ONE-TO-MANY: Event -> Deliverable
        ('fkr_event_deliv', 'pt_event_c0', 'pt_deliverable_c1', '1', '0..N', '1 : N (One-to-Many)\nEvent.id -> Deliverable.eventId', 'strokeColor=#0d9488;strokeWidth=2;'),

        # 1:N ONE-TO-MANY: Event -> Ledger
        ('fkr_event_ledger', 'pt_event_c0', 'pt_ledger_c1', '1', '0..N', '1 : N (One-to-Many)\nEvent.id -> Ledger.eventId', 'strokeColor=#059669;strokeWidth=2;'),

        # Clearance Verification Gate: Deliverable -> Ledger
        ('fkr_gate_deliv_ledger', 'pt_deliverable_c5', 'pt_ledger_c9', '', '', 'Clearance Gate: STATUS = \'VERIFIED\'\nEnables Escrow Payout (READY_TO_CLAIM)', 'strokeColor=#059669;strokeWidth=3;dashed=1;fillColor=#ecfdf5;')
    ]

    xml = ['<mxGraphModel dx="1420" dy="880" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1440" pageHeight="1240" background="#ffffff">']
    xml.append('  <root>')
    xml.append('    <mxCell id="0" />')
    xml.append('    <mxCell id="1" parent="0" />')

    # Header Title Banner
    xml.append('''    <mxCell id="hdr_bg" value="" style="rounded=1;arcSize=4;fillColor=#0f172a;strokeColor=#1e293b;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="80" y="30" width="1280" height="75" as="geometry" />
    </mxCell>
    <mxCell id="hdr_title" value="ALM T.A.L.E.N.T. — Physical Database Schema &amp; Relational Topology" style="text;html=1;align=left;verticalAlign=middle;fontSize=20;fontStyle=1;fontColor=#ffffff;spacingLeft=20;" vertex="1" parent="1">
      <mxGeometry x="90" y="38" width="850" height="34" as="geometry" />
    </mxCell>
    <mxCell id="hdr_sub" value="Explicit 1:1 and 1:N Physical Foreign Keys, Unique Constraints, Column-to-Column Routing &amp; Cascade Integrity Rules" style="text;html=1;align=left;verticalAlign=middle;fontSize=12;fontColor=#94a3b8;spacingLeft=20;" vertex="1" parent="1">
      <mxGeometry x="90" y="68" width="950" height="26" as="geometry" />
    </mxCell>
    <mxCell id="hdr_badge" value="POSTGRESQL 16+" style="rounded=1;arcSize=20;fillColor=#059669;strokeColor=none;fontSize=11;fontStyle=1;fontColor=#ffffff;align=center;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="1210" y="48" width="130" height="28" as="geometry" />
    </mxCell>''')

    # Add Tables
    for tbl in tables:
        t_id = tbl['id']
        th = themes[tbl['theme']]
        x = tbl['x']
        y = tbl['y']
        w = tbl['w']
        h = tbl['h']

        xml.append(f'''    <mxCell id="{t_id}" value="" style="swimlane;fontStyle=1;align=center;verticalAlign=top;childLayout=stackLayout;horizontal=1;startSize=52;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginBottom=0;html=1;rounded=1;arcSize=6;shadow=1;fillColor={th['body_fill']};strokeColor={th['border']};strokeWidth=1.5;" vertex="1" parent="1">
      <mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry" />
    </mxCell>''')

        # Header Title Cell
        title_raw = f"<b style='font-size:13px;color:{th['header_font']};font-family:monospace;'>&laquo;Table&raquo; {tbl['name']}</b><br/><span style='font-size:9.5px;color:#cbd5e1;font-weight:normal;'>{tbl['sub']}</span>"
        title_escaped = escape_xml_attr(title_raw)
        xml.append(f'''    <mxCell id="{t_id}_hdr" value="{title_escaped}" style="text;strokeColor=none;fillColor={th['header_fill']};align=center;verticalAlign=middle;spacingLeft=4;spacingRight=4;rotatable=0;points=[];portConstraint=eastwest;html=1;" vertex="1" parent="{t_id}">
      <mxGeometry y="0" width="{w}" height="52" as="geometry" />
    </mxCell>''')

        # Column Rows
        curr_y = 52
        row_h = 23
        for idx, (c_key, c_name, c_type, c_mod) in enumerate(tbl['cols']):
            r_id = f"{t_id}_c{idx}"
            if 'PK' in c_key:
                k_style = "<b style='color:#ef4444;font-family:monospace;'>[PK] </b>"
            elif 'FK' in c_key:
                k_style = f"<b style='color:#3b82f6;font-family:monospace;'>[{c_key}] </b>"
            elif 'UQ' in c_key:
                k_style = "<b style='color:#8b5cf6;font-family:monospace;'>[UQ] </b>"
            else:
                k_style = "&#160;&#160;&#160;&#160;&#160;&#160;&#160;"

            line_raw = f"{k_style}<b style='color:#0f172a;font-family:monospace;font-size:10.5px;'>{c_name}</b>: <span style='color:#0369a1;font-family:monospace;font-size:10px;'>{c_type}</span> <span style='color:#64748b;font-size:9px;'>{c_mod}</span>"
            line_escaped = escape_xml_attr(line_raw)

            xml.append(f'''    <mxCell id="{r_id}" value="{line_escaped}" style="text;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=6;spacingRight=6;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;html=1;" vertex="1" parent="{t_id}">
      <mxGeometry y="{curr_y}" width="{w}" height="{row_h}" as="geometry" />
    </mxCell>''')
            curr_y += row_h

        # Index / Constraint Footer inside table
        if tbl.get('idx'):
            idx_id = f"{t_id}_idx"
            idx_raw = f"<span style='color:#475569;font-size:9px;font-family:monospace;font-style:italic;'>&#9670; {tbl['idx']}</span>"
            idx_escaped = escape_xml_attr(idx_raw)
            xml.append(f'''    <mxCell id="{idx_id}" value="{idx_escaped}" style="text;strokeColor=none;fillColor=#e2e8f0;align=left;verticalAlign=middle;spacingLeft=8;spacingRight=6;overflow=hidden;rotatable=0;points=[];portConstraint=eastwest;html=1;" vertex="1" parent="{t_id}">
      <mxGeometry y="{curr_y}" width="{w}" height="24" as="geometry" />
    </mxCell>''')

    # Add Relationships with explicit column-to-column connections
    for rel in relationships:
        r_id, src_col, tgt_col, s_card, t_card, lbl, style_extra = rel
        lbl_escaped = escape_xml_attr(lbl)

        if not s_card and not t_card:
            edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;fontStyle=1;fontColor=#047857;labelBackgroundColor=#ecfdf5;labelBorderColor=#6ee7b7;endArrow=classic;endFill=1;startArrow=none;{style_extra}"
        elif s_card == '1' and t_card == '1': # 1:1 One-to-One
            edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;fontStyle=1;fontColor=#312e81;labelBackgroundColor=#ffffff;labelBorderColor=#818cf8;endArrow=ERmandOne;endFill=0;startArrow=ERmandOne;startFill=0;{style_extra}"
        elif s_card == '1' and t_card == '0..N': # 1:N One-to-Many
            edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=9.5;fontColor=#1e293b;labelBackgroundColor=#ffffff;labelBorderColor=#cbd5e1;endArrow=ERmany;endFill=0;startArrow=ERmandOne;startFill=0;{style_extra}"
        elif s_card == '0..1' and t_card == '0..N': # 0..1:N Optional One-to-Many
            edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=9.5;fontColor=#1e293b;labelBackgroundColor=#ffffff;labelBorderColor=#cbd5e1;endArrow=ERmany;endFill=0;startArrow=ERzeroToOne;startFill=0;{style_extra}"
        else:
            edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=9.5;fontColor=#1e293b;labelBackgroundColor=#ffffff;labelBorderColor=#cbd5e1;endArrow=classic;endFill=1;startArrow=none;{style_extra}"

        xml.append(f'''    <mxCell id="{r_id}" value="{lbl_escaped}" style="{edge_style}" edge="1" source="{src_col}" target="{tgt_col}" parent="1">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>''')

    # Legend Footer
    xml.append('''    <mxCell id="legend_bg" value="" style="rounded=1;arcSize=6;fillColor=#f8fafc;strokeColor=#cbd5e1;strokeWidth=1;" vertex="1" parent="1">
      <mxGeometry x="80" y="1180" width="1280" height="50" as="geometry" />
    </mxCell>
    <mxCell id="leg_title" value="Physical Schema Legend:" style="text;html=1;fontSize=11;fontStyle=1;fontColor=#1e293b;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="95" y="1191" width="150" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_pk" value="[PK] Primary Key" style="text;html=1;fontSize=10;fontColor=#ef4444;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="250" y="1191" width="120" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_fk" value="[FK] Foreign Key" style="text;html=1;fontSize=10;fontColor=#3b82f6;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="375" y="1191" width="120" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_11" value="1 : 1 (One-to-One) = FK + UNIQUE" style="text;html=1;fontSize=10;fontColor=#6366f1;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="500" y="1191" width="210" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_1n" value="1 : N (One-to-Many) = Standard FK" style="text;html=1;fontSize=10;fontColor=#0284c7;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="715" y="1191" width="200" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_ref" value="CASCADE Deletion Supported" style="text;html=1;fontSize=10;fontColor=#059669;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="920" y="1191" width="180" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_engine" value="Storage: PostgreSQL 16+ • Prisma ORM" style="text;html=1;fontSize=10;fontColor=#64748b;fontStyle=2;align=right;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="1105" y="1191" width="240" height="26" as="geometry" />
    </mxCell>''')

    xml.append('  </root>')
    xml.append('</mxGraphModel>')

    model_content = "\n".join(xml)

    file_content = f'''<mxfile host="app.diagrams.net" modified="2026-11-03T12:00:00.000Z" agent="Antigravity" version="24.0.0">
  <diagram id="physical_db_schema" name="Physical Database Schema (SQL PDM)">
    {model_content}
  </diagram>
</mxfile>'''

    return model_content, file_content

if __name__ == '__main__':
    model_xml, file_xml = build_physical_schema_diagram()

    try:
        ET.fromstring(model_xml)
        print("PASS: Physical Schema Model XML is 100% valid XML!")
    except Exception as e:
        print(f"FAIL: Model XML validation error: {e}")

    try:
        ET.fromstring(file_xml)
        print("PASS: Physical Schema File XML is 100% valid XML!")
    except Exception as e:
        print(f"FAIL: File XML validation error: {e}")

    with open("physical_db_schema_model_only.xml", "w", encoding="utf-8") as f:
        f.write(model_xml)

    with open("physical_db_schema_drawio.xml", "w", encoding="utf-8") as f:
        f.write(file_xml)

    print("Saved physical_db_schema_model_only.xml and physical_db_schema_drawio.xml successfully.")
