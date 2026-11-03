import xml.etree.ElementTree as ET

def escape_xml_attr(s: str) -> str:
    """Properly escapes text for XML attribute values (including inner HTML)."""
    # First convert real newlines to HTML break for html=1 labels
    s = s.replace('\n', '<br/>')
    s = s.replace('&', '&amp;')
    s = s.replace('<', '&lt;')
    s = s.replace('>', '&gt;')
    s = s.replace('"', '&quot;')
    s = s.replace("'", '&apos;')
    return s

def build_erd_diagram():
    themes = {
        'navy': {
            'header_fill': '#1e293b', 'header_stroke': '#0f172a', 'header_font': '#ffffff',
            'badge_fill': '#3b82f6', 'body_fill': '#f8fafc', 'border': '#94a3b8'
        },
        'indigo': {
            'header_fill': '#312e81', 'header_stroke': '#1e1b4b', 'header_font': '#ffffff',
            'badge_fill': '#6366f1', 'body_fill': '#f5f3ff', 'border': '#a5b4fc'
        },
        'amber': {
            'header_fill': '#78350f', 'header_stroke': '#451a03', 'header_font': '#ffffff',
            'badge_fill': '#f59e0b', 'body_fill': '#fffbeb', 'border': '#fcd34d'
        },
        'blue': {
            'header_fill': '#0c4a6e', 'header_stroke': '#082f49', 'header_font': '#ffffff',
            'badge_fill': '#0284c7', 'body_fill': '#f0f9ff', 'border': '#7dd3fc'
        },
        'teal': {
            'header_fill': '#134e4a', 'header_stroke': '#042f2e', 'header_font': '#ffffff',
            'badge_fill': '#0d9488', 'body_fill': '#f0fdfa', 'border': '#5eead4'
        },
        'emerald': {
            'header_fill': '#064e3b', 'header_stroke': '#022c22', 'header_font': '#ffffff',
            'badge_fill': '#10b981', 'body_fill': '#ecfdf5', 'border': '#6ee7b7'
        },
        'purple': {
            'header_fill': '#581c87', 'header_stroke': '#3b0764', 'header_font': '#ffffff',
            'badge_fill': '#a855f7', 'body_fill': '#faf5ff', 'border': '#d8b4fe'
        },
        'rose': {
            'header_fill': '#881337', 'header_stroke': '#4c0519', 'header_font': '#ffffff',
            'badge_fill': '#f43f5e', 'body_fill': '#fff1f2', 'border': '#fda4af'
        }
    }

    tables = [
        {
            'id': 't_user',
            'title': 'USER',
            'domain': 'Authentication & Root Identity',
            'theme': 'navy',
            'x': 80, 'y': 140, 'w': 280, 'h': 300,
            'fields': [
                ('PK', 'id', 'TEXT (CUID)'),
                ('UQ', 'email', 'TEXT'),
                (' ', 'name', 'TEXT'),
                (' ', 'passwordHash', 'TEXT (Salted bcrypt)'),
                (' ', 'role', 'ENUM (UserRole)'),
                (' ', 'organization', 'TEXT (Optional)'),
                (' ', 'lifetimeSpend', 'FLOAT (Default 0.0)'),
                (' ', 'isVerified', 'BOOLEAN (Default false)'),
                (' ', 'createdAt', 'TIMESTAMP'),
                (' ', 'updatedAt', 'TIMESTAMP')
            ]
        },
        {
            'id': 't_talent',
            'title': 'TALENT',
            'domain': 'Talent Professional Profile',
            'theme': 'indigo',
            'x': 540, 'y': 140, 'w': 280, 'h': 300,
            'fields': [
                ('PK', 'id', 'TEXT (CUID)'),
                ('FK, UQ', 'userId', 'TEXT -> User.id [CASCADE]'),
                (' ', 'category', 'TEXT (Models, Hosts, etc.)'),
                (' ', 'bio', 'TEXT (Portfolio summary)'),
                (' ', 'baseRate', 'FLOAT (PHP rate/hr)'),
                (' ', 'rating', 'FLOAT (Default 5.0)'),
                (' ', 'reviewsCount', 'INTEGER (Default 0)'),
                (' ', 'portfolio', 'TEXT (URL)'),
                (' ', 'createdAt', 'TIMESTAMP'),
                (' ', 'updatedAt', 'TIMESTAMP')
            ]
        },
        {
            'id': 't_review',
            'title': 'REVIEW',
            'domain': 'Client Rating & Feedback',
            'theme': 'rose',
            'x': 980, 'y': 140, 'w': 260, 'h': 210,
            'fields': [
                ('PK', 'id', 'TEXT (CUID)'),
                ('FK', 'authorId', 'TEXT -> User.id [CASCADE]'),
                ('FK', 'talentId', 'TEXT -> Talent.id [CASCADE]'),
                (' ', 'rating', 'INTEGER (1 to 5 Stars)'),
                (' ', 'text', 'TEXT (Commentary)'),
                (' ', 'createdAt', 'TIMESTAMP')
            ]
        },
        {
            'id': 't_chatroom',
            'title': 'CHAT_ROOM',
            'domain': 'Direct 1-on-1 Comms Nexus',
            'theme': 'rose',
            'x': 80, 'y': 510, 'w': 260, 'h': 210,
            'fields': [
                ('PK', 'id', 'TEXT (CUID)'),
                ('FK', 'clientId', 'TEXT -> User.id [CASCADE]'),
                ('FK', 'talentId', 'TEXT -> Talent.id [CASCADE]'),
                (' ', 'createdAt', 'TIMESTAMP'),
                (' ', 'updatedAt', 'TIMESTAMP'),
                ('Rel', 'messages', '1:N ChatMessage[]')
            ]
        },
        {
            'id': 't_booking',
            'title': 'BOOKING',
            'domain': 'Direct Client Engagement Contract',
            'theme': 'amber',
            'x': 400, 'y': 510, 'w': 270, 'h': 250,
            'fields': [
                ('PK', 'id', 'TEXT (CUID)'),
                ('FK', 'clientId', 'TEXT -> User.id [CASCADE]'),
                ('FK', 'talentId', 'TEXT -> Talent.id [CASCADE]'),
                ('FK', 'eventId', 'TEXT -> Event.id [SET NULL]'),
                (' ', 'date', 'TIMESTAMP (Event Schedule)'),
                (' ', 'location', 'TEXT (Venue address)'),
                (' ', 'status', 'TEXT (CONFIRMED / COMPL)'),
                (' ', 'createdAt', 'TIMESTAMP')
            ]
        },
        {
            'id': 't_event',
            'title': 'EVENT',
            'domain': 'Master Logistics & Production',
            'theme': 'blue',
            'x': 730, 'y': 510, 'w': 270, 'h': 250,
            'fields': [
                ('PK', 'id', 'TEXT (CUID)'),
                ('FK', 'createdBy', 'TEXT -> User.id [CASCADE]'),
                (' ', 'name', 'TEXT (Event title)'),
                (' ', 'location', 'TEXT (Venue / City)'),
                (' ', 'date', 'TIMESTAMP (Target execution)'),
                (' ', 'status', 'ENUM (CONFIRMED/BIDDING/...)'),
                (' ', 'details', 'TEXT (Scope notes)'),
                (' ', 'createdAt', 'TIMESTAMP')
            ]
        },
        {
            'id': 't_eventtag',
            'title': 'EVENT_TAG',
            'domain': 'Broadcast Role / Talent Tag',
            'theme': 'blue',
            'x': 1060, 'y': 480, 'w': 240, 'h': 190,
            'fields': [
                ('PK', 'id', 'TEXT (CUID)'),
                ('FK', 'eventId', 'TEXT -> Event.id [CASCADE]'),
                (' ', 'label', 'TEXT (@role or @talent)'),
                (' ', 'type', 'TEXT (ROLE / TALENT)'),
                ('Rel', 'scope', 'Broadcast discovery tag')
            ]
        },
        {
            'id': 't_bid',
            'title': 'BID',
            'domain': 'Role Expression of Interest',
            'theme': 'purple',
            'x': 1060, 'y': 710, 'w': 240, 'h': 210,
            'fields': [
                ('PK', 'id', 'TEXT (CUID)'),
                ('FK', 'eventId', 'TEXT -> Event.id [CASCADE]'),
                ('FK', 'talentId', 'TEXT -> Talent.id [CASCADE]'),
                (' ', 'role', 'TEXT (Applied role name)'),
                (' ', 'status', 'ENUM (PENDING/ACCEPTED/REJ)'),
                (' ', 'createdAt', 'TIMESTAMP')
            ]
        },
        {
            'id': 't_deliverable',
            'title': 'DELIVERABLE',
            'domain': 'Proof of Performance (Clearing)',
            'theme': 'teal',
            'x': 340, 'y': 840, 'w': 310, 'h': 250,
            'fields': [
                ('PK', 'id', 'TEXT (CUID)'),
                ('FK', 'eventId', 'TEXT -> Event.id [CASCADE]'),
                ('FK', 'talentId', 'TEXT -> Talent.id [CASCADE]'),
                (' ', 'link', 'TEXT (Drive / Social proof)'),
                (' ', 'attachments', 'TEXT[] (Direct image URLs)'),
                (' ', 'status', 'ENUM (AWAITING/REVIEW/VERIFIED)'),
                (' ', 'feedback', 'TEXT (Admin review note)'),
                (' ', 'submittedAt', 'TIMESTAMP')
            ]
        },
        {
            'id': 't_ledger',
            'title': 'LEDGER',
            'domain': 'Escrow & Automated TF Splits',
            'theme': 'emerald',
            'x': 740, 'y': 840, 'w': 300, 'h': 250,
            'fields': [
                ('PK', 'id', 'TEXT (CUID)'),
                ('FK', 'eventId', 'TEXT -> Event.id [CASCADE]'),
                ('FK', 'talentId', 'TEXT -> Talent.id [CASCADE]'),
                (' ', 'grossAmount', 'FLOAT (Total event billing)'),
                (' ', 'agencyPercent', 'FLOAT (Agency cut % e.g. 20%)'),
                (' ', 'netPool', 'FLOAT (Gross - Agency fee)'),
                (' ', 'talentShare', 'FLOAT (% of net pool)'),
                (' ', 'talentPayout', 'FLOAT (Calculated TF PHP)'),
                (' ', 'status', 'ENUM (PROCESSING/READY/CLMD)')
            ]
        }
    ]

    relationships = [
        ('rel_user_talent', 't_user', 't_talent', '1', '0..1', 'extends profile (1:1 closed roster)', 'strokeColor=#6366f1;strokeWidth=2;'),
        ('rel_user_event', 't_user', 't_event', '1', '0..N', 'creates (createdBy)', 'strokeColor=#0284c7;strokeWidth=2;'),
        ('rel_user_booking', 't_user', 't_booking', '1', '0..N', 'books talent (clientId)', 'strokeColor=#f59e0b;strokeWidth=2;'),
        ('rel_user_chat', 't_user', 't_chatroom', '1', '0..N', 'initiates chat (clientId)', 'strokeColor=#e11d48;strokeWidth=1.5;'),
        ('rel_user_review', 't_user', 't_review', '1', '0..N', 'authors review (authorId)', 'strokeColor=#e11d48;strokeWidth=1.5;'),
        
        ('rel_talent_booking', 't_talent', 't_booking', '1', '0..N', 'assigned performer (talentId)', 'strokeColor=#f59e0b;strokeWidth=2;'),
        ('rel_talent_chat', 't_talent', 't_chatroom', '1', '0..N', 'participates (talentId)', 'strokeColor=#e11d48;strokeWidth=1.5;dashed=1;'),
        ('rel_talent_review', 't_talent', 't_review', '1', '0..N', 'evaluated talent (talentId)', 'strokeColor=#e11d48;strokeWidth=1.5;'),
        ('rel_talent_bid', 't_talent', 't_bid', '1', '0..N', 'shows interest (talentId)', 'strokeColor=#a855f7;strokeWidth=1.5;'),
        ('rel_talent_deliv', 't_talent', 't_deliverable', '1', '0..N', 'submits proof (talentId)', 'strokeColor=#0d9488;strokeWidth=2;'),
        ('rel_talent_ledger', 't_talent', 't_ledger', '1', '0..N', 'payout recipient (talentId)', 'strokeColor=#10b981;strokeWidth=2;'),
        
        ('rel_event_booking', 't_event', 't_booking', '0..1', '0..N', 'links logistics (eventId)', 'strokeColor=#f59e0b;strokeWidth=1.5;dashed=1;'),
        ('rel_event_tag', 't_event', 't_eventtag', '1', '0..N', 'categorizes (eventId)', 'strokeColor=#0284c7;strokeWidth=1.5;'),
        ('rel_event_bid', 't_event', 't_bid', '1', '0..N', 'broadcasts roles (eventId)', 'strokeColor=#a855f7;strokeWidth=1.5;'),
        ('rel_event_deliv', 't_event', 't_deliverable', '1', '0..N', 'requires proof (eventId)', 'strokeColor=#0d9488;strokeWidth=2;'),
        ('rel_event_ledger', 't_event', 't_ledger', '1', '0..N', 'bills escrow pool (eventId)', 'strokeColor=#10b981;strokeWidth=2;'),
        
        ('rel_gate_deliv_ledger', 't_deliverable', 't_ledger', '', '', 'STATUS = VERIFIED triggers payout unlock\n(READY_TO_CLAIM in Escrow)', 'strokeColor=#059669;strokeWidth=3;dashed=1;fillColor=#ecfdf5;')
    ]

    xml = ['<mxGraphModel dx="1420" dy="880" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1400" pageHeight="1180" background="#ffffff">']
    xml.append('  <root>')
    xml.append('    <mxCell id="0" />')
    xml.append('    <mxCell id="1" parent="0" />')

    # Header Title Banner
    xml.append('''    <mxCell id="hdr_bg" value="" style="rounded=1;arcSize=4;fillColor=#0f172a;strokeColor=#1e293b;shadow=1;" vertex="1" parent="1">
      <mxGeometry x="80" y="30" width="1220" height="75" as="geometry" />
    </mxCell>
    <mxCell id="hdr_title" value="ALM T.A.L.E.N.T. — Entity-Relationship Architecture (ERD)" style="text;html=1;align=left;verticalAlign=middle;fontSize=20;fontStyle=1;fontColor=#ffffff;spacingLeft=20;" vertex="1" parent="1">
      <mxGeometry x="90" y="38" width="800" height="34" as="geometry" />
    </mxCell>
    <mxCell id="hdr_sub" value="Prisma Relational Data Model (PostgreSQL) • Foreign Keys, Multi-Role Access &amp; Deliverable-to-Payout Verification Workflow" style="text;html=1;align=left;verticalAlign=middle;fontSize=12;fontColor=#94a3b8;spacingLeft=20;" vertex="1" parent="1">
      <mxGeometry x="90" y="68" width="900" height="26" as="geometry" />
    </mxCell>
    <mxCell id="hdr_badge" value="PROD SCHEMA v2.4" style="rounded=1;arcSize=20;fillColor=#3b82f6;strokeColor=none;fontSize=11;fontStyle=1;fontColor=#ffffff;align=center;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="1150" y="48" width="130" height="28" as="geometry" />
    </mxCell>''')

    # Add tables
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
        
        # Header title
        title_raw = f"<b style='font-size:14px;color:{th['header_font']};letter-spacing:1px;'>{tbl['title']}</b><br/><span style='font-size:10px;color:#cbd5e1;font-weight:normal;'>{tbl['domain']}</span>"
        title_escaped = escape_xml_attr(title_raw)
        
        xml.append(f'''    <mxCell id="{t_id}_header" value="{title_escaped}" style="text;strokeColor=none;fillColor={th['header_fill']};align=center;verticalAlign=middle;spacingLeft=4;spacingRight=4;rotatable=0;points=[];portConstraint=eastwest;html=1;" vertex="1" parent="{t_id}">
      <mxGeometry y="0" width="{w}" height="52" as="geometry" />
    </mxCell>''')

        # Row items
        row_h = 24
        curr_y = 52
        for idx, (f_type, f_name, f_desc) in enumerate(tbl['fields']):
            row_id = f"{t_id}_r{idx}"
            
            if 'PK' in f_type:
                badge = "<b style='color:#ef4444;'>PK </b>"
            elif 'FK' in f_type:
                badge = f"<b style='color:#3b82f6;'>{f_type} </b>"
            elif 'UQ' in f_type:
                badge = "<b style='color:#8b5cf6;'>UQ </b>"
            elif 'Rel' in f_type:
                badge = "<span style='color:#10b981;font-weight:bold;'>[Rel] </span>"
            else:
                badge = "&#160;&#160;&#160;&#160;&#160;"
                
            field_raw = f"{badge}<b style='color:#0f172a;font-family:monospace;font-size:11px;'>{f_name}</b>: <span style='color:#64748b;font-size:10px;'>{f_desc}</span>"
            field_escaped = escape_xml_attr(field_raw)
            
            xml.append(f'''    <mxCell id="{row_id}" value="{field_escaped}" style="text;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=8;spacingRight=8;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;html=1;" vertex="1" parent="{t_id}">
      <mxGeometry y="{curr_y}" width="{w}" height="{row_h}" as="geometry" />
    </mxCell>''')
            curr_y += row_h

    # Add Relationships / Edges
    for rel in relationships:
        r_id, src, tgt, s_card, t_card, lbl, style_extra = rel
        lbl_escaped = escape_xml_attr(lbl)
        
        if not s_card and not t_card:
            edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;fontStyle=1;fontColor=#047857;labelBackgroundColor=#ecfdf5;labelBorderColor=#6ee7b7;endArrow=classic;endFill=1;startArrow=none;{style_extra}"
        elif s_card == '1' and t_card == '0..1':
            edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;fontColor=#334155;labelBackgroundColor=#ffffff;labelBorderColor=#cbd5e1;endArrow=ERzeroToOne;endFill=0;startArrow=ERmandOne;startFill=0;{style_extra}"
        elif s_card == '1' and t_card == '0..N':
            edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;fontColor=#334155;labelBackgroundColor=#ffffff;labelBorderColor=#cbd5e1;endArrow=ERmany;endFill=0;startArrow=ERmandOne;startFill=0;{style_extra}"
        elif s_card == '0..1' and t_card == '0..N':
            edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;fontColor=#334155;labelBackgroundColor=#ffffff;labelBorderColor=#cbd5e1;endArrow=ERmany;endFill=0;startArrow=ERzeroToOne;startFill=0;{style_extra}"
        else:
            edge_style = f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;fontColor=#334155;labelBackgroundColor=#ffffff;labelBorderColor=#cbd5e1;endArrow=classic;endFill=1;startArrow=none;{style_extra}"

        xml.append(f'''    <mxCell id="{r_id}" value="{lbl_escaped}" style="{edge_style}" edge="1" source="{src}" target="{tgt}" parent="1">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>''')

    # Legend / Key Footer Banner
    xml.append('''    <mxCell id="legend_bg" value="" style="rounded=1;arcSize=6;fillColor=#f8fafc;strokeColor=#cbd5e1;strokeWidth=1;" vertex="1" parent="1">
      <mxGeometry x="80" y="1115" width="1220" height="50" as="geometry" />
    </mxCell>
    <mxCell id="leg_title" value="ERD Notation Key:" style="text;html=1;fontSize=11;fontStyle=1;fontColor=#1e293b;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="95" y="1126" width="110" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_pk" value="PK Primary Key" style="text;html=1;fontSize=10;fontColor=#ef4444;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="215" y="1126" width="100" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_fk" value="FK Foreign Key Reference" style="text;html=1;fontSize=10;fontColor=#3b82f6;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="325" y="1126" width="150" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_uq" value="UQ Unique Index" style="text;html=1;fontSize=10;fontColor=#8b5cf6;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="485" y="1126" width="110" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_card" value="1 : 0..N Crow&apos;s Foot Cardinality" style="text;html=1;fontSize=10;fontColor=#475569;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="605" y="1126" width="170" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_gate" value="---&gt; Deliverable-to-Payout Verification Gate" style="text;html=1;fontSize=10;fontColor=#059669;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="785" y="1126" width="240" height="26" as="geometry" />
    </mxCell>
    <mxCell id="leg_db" value="Engine: PostgreSQL 15+ / Prisma ORM" style="text;html=1;fontSize=10;fontColor=#64748b;fontStyle=2;align=right;verticalAlign=middle;" vertex="1" parent="1">
      <mxGeometry x="1050" y="1126" width="230" height="26" as="geometry" />
    </mxCell>''')

    xml.append('  </root>')
    xml.append('</mxGraphModel>')
    
    model_content = "\n".join(xml)
    
    file_content = f'''<mxfile host="app.diagrams.net" modified="2026-11-03T12:00:00.000Z" agent="Antigravity" version="24.0.0">
  <diagram id="erd_architecture" name="Entity-Relationship Architecture">
    {model_content}
  </diagram>
</mxfile>'''
    
    return model_content, file_content

if __name__ == '__main__':
    model_xml, file_xml = build_erd_diagram()
    
    # Validate with ElementTree
    try:
        ET.fromstring(model_xml)
        print("PASS: Model XML is 100% valid XML!")
    except Exception as e:
        print(f"FAIL: Model XML validation error: {e}")
        
    try:
        ET.fromstring(file_xml)
        print("PASS: File XML is 100% valid XML!")
    except Exception as e:
        print(f"FAIL: File XML validation error: {e}")
        
    with open("erd_diagram_model_only.xml", "w", encoding="utf-8") as f:
        f.write(model_xml)
        
    with open("erd_diagram_drawio.xml", "w", encoding="utf-8") as f:
        f.write(file_xml)
        
    print("Files saved successfully.")
