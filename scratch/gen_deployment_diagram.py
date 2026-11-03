import xml.etree.ElementTree as ET

def build_deployment_diagrams():
    # ─────────────────────────────────────────────────────────────────────────
    # PAGE 1: CANONICAL MINIMALIST REPLICA (EXACTLY LIKE THE USER'S PICTURE)
    # ─────────────────────────────────────────────────────────────────────────
    p1 = []
    p1.append('<mxGraphModel dx="1200" dy="700" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1200" pageHeight="460" background="#ffffff">')
    p1.append('  <root>')
    p1.append('    <mxCell id="0" />')
    p1.append('    <mxCell id="1" parent="0" />')

    # Node 1: Client Device
    p1.append('    <mxCell id="p1_n1" value="&lt;p style=&quot;margin:0px;margin-top:8px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;&quot;&gt;&amp;laquo;device&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;&quot;&gt;Client Device&lt;/b&gt;&lt;/p&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.06;darkOpacity2=0.12;size=18;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=top;align=center;" vertex="1" parent="1">')
    p1.append('      <mxGeometry x="60" y="80" width="240" height="230" as="geometry" />')
    p1.append('    </mxCell>')

    # Artifact 1: Web Browser (Inner 3D cube)
    p1.append('    <mxCell id="p1_a1" value="&lt;p style=&quot;margin:0px;margin-top:14px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;&quot;&gt;&amp;laquo;artifact&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;&quot;&gt;Web Browser&lt;/b&gt;&lt;/p&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.06;darkOpacity2=0.12;size=14;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=top;align=center;" vertex="1" parent="p1_n1">')
    p1.append('      <mxGeometry x="25" y="75" width="185" height="130" as="geometry" />')
    p1.append('    </mxCell>')

    # Node 2: Web / Application Server
    p1.append('    <mxCell id="p1_n2" value="&lt;p style=&quot;margin:0px;margin-top:6px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:10px;&quot;&gt;&amp;laquo;execution environment&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:12px;&quot;&gt;Web / Application Server&lt;/b&gt;&lt;/p&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.06;darkOpacity2=0.12;size=18;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=top;align=center;" vertex="1" parent="1">')
    p1.append('      <mxGeometry x="480" y="80" width="240" height="230" as="geometry" />')
    p1.append('    </mxCell>')

    # Artifact 2: ALM Backend Engine (Inner 3D cube)
    p1.append('    <mxCell id="p1_a2" value="&lt;p style=&quot;margin:0px;margin-top:14px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;&quot;&gt;&amp;laquo;artifact&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;&quot;&gt;ALM Backend Engine&lt;/b&gt;&lt;/p&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.06;darkOpacity2=0.12;size=14;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=top;align=center;" vertex="1" parent="p1_n2">')
    p1.append('      <mxGeometry x="25" y="75" width="185" height="130" as="geometry" />')
    p1.append('    </mxCell>')

    # Node 3: Database Server
    p1.append('    <mxCell id="p1_n3" value="&lt;p style=&quot;margin:0px;margin-top:6px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:10px;&quot;&gt;&amp;laquo;execution environment&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:12px;&quot;&gt;Database Server&lt;/b&gt;&lt;/p&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.06;darkOpacity2=0.12;size=18;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=top;align=center;" vertex="1" parent="1">')
    p1.append('      <mxGeometry x="900" y="80" width="240" height="230" as="geometry" />')
    p1.append('    </mxCell>')

    # Artifact 3: Relational Database (Inner 3D cube)
    p1.append('    <mxCell id="p1_a3" value="&lt;p style=&quot;margin:0px;margin-top:14px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;&quot;&gt;&amp;laquo;artifact&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;&quot;&gt;Relational Database&lt;/b&gt;&lt;/p&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.06;darkOpacity2=0.12;size=14;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=top;align=center;" vertex="1" parent="p1_n3">')
    p1.append('      <mxGeometry x="25" y="75" width="185" height="130" as="geometry" />')
    p1.append('    </mxCell>')

    # Communication Path 1: Client -> Web/App Server (HTTPS / TCP-IP)
    p1.append('    <mxCell id="p1_path1" value="&lt;span style=&quot;font-size:10px;&quot;&gt;&amp;laquo;protocol&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:11px;&quot;&gt;HTTPS / TCP-IP&lt;/b&gt;" style="endArrow=none;html=1;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" source="p1_n1" target="p1_n2">')
    p1.append('      <mxGeometry relative="1" as="geometry" />')
    p1.append('    </mxCell>')

    # Communication Path 2: Web/App Server -> Database Server (SQL / TCP-IP)
    p1.append('    <mxCell id="p1_path2" value="&lt;span style=&quot;font-size:10px;&quot;&gt;&amp;laquo;protocol&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:11px;&quot;&gt;SQL / TCP-IP&lt;/b&gt;" style="endArrow=none;html=1;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" source="p1_n2" target="p1_n3">')
    p1.append('      <mxGeometry relative="1" as="geometry" />')
    p1.append('    </mxCell>')

    # Caption (Bottom)
    p1.append('    <mxCell id="p1_caption" value="Figure 11. UML Deployment Diagram" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=17;fontStyle=2;fontColor=#000000;fontFamily=Times New Roman,Arial,sans-serif;" vertex="1" parent="1">')
    p1.append('      <mxGeometry x="60" y="350" width="1080" height="40" as="geometry" />')
    p1.append('    </mxCell>')

    p1.append('  </root>')
    p1.append('</mxGraphModel>')

    # ─────────────────────────────────────────────────────────────────────────
    # PAGE 2: STYLED ALM HARDWARE TOPOLOGY (FIGURE 11 STRUCTURE + PROJECT THEME)
    # ─────────────────────────────────────────────────────────────────────────
    p2 = []
    p2.append('<mxGraphModel dx="1200" dy="700" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1360" pageHeight="680" background="#ffffff">')
    p2.append('  <root>')
    p2.append('    <mxCell id="0" />')
    p2.append('    <mxCell id="1" parent="0" />')

    # Top Header Bar (Matching ERD & Previous Diagrams)
    p2.append('    <mxCell id="p2_hdr_bg" value="" style="rounded=1;arcSize=4;fillColor=#0f172a;strokeColor=#1e293b;shadow=1;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="50" y="20" width="1260" height="68" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_hdr_title" value="ALM T.A.L.E.N.T. — UML Deployment Architecture Diagram" style="text;html=1;align=left;verticalAlign=middle;fontSize=19;fontStyle=1;fontColor=#ffffff;spacingLeft=16;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="55" y="27" width="850" height="30" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_hdr_sub" value="Physical Hardware Topology: Client Tier Devices • Edge Next.js Application Server • PostgreSQL Relational Database" style="text;html=1;align=left;verticalAlign=middle;fontSize=11;fontColor=#94a3b8;spacingLeft=16;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="55" y="52" width="900" height="24" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_hdr_badge" value="PROD TOPOLOGY v2.4" style="rounded=1;arcSize=20;fillColor=#3b82f6;strokeColor=none;fontSize=10;fontStyle=1;fontColor=#ffffff;align=center;verticalAlign=middle;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="1140" y="38" width="150" height="28" as="geometry" />')
    p2.append('    </mxCell>')

    # ── NODE 1: CLIENT DEVICE (Sky Blue Theme) ──
    p2.append('    <mxCell id="p2_n1" value="&lt;p style=&quot;margin:0px;margin-top:10px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;color:#0284c7;font-weight:bold;&quot;&gt;&amp;laquo;device&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:14px;color:#0f172a;&quot;&gt;Client Device&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#64748b;&quot;&gt;Desktop Workstation / Mobile Smartphone&lt;/span&gt;&lt;/p&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.08;darkOpacity2=0.15;size=22;fillColor=#f0f9ff;strokeColor=#0284c7;strokeWidth=2;shadow=1;verticalAlign=top;align=center;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="50" y="125" width="340" height="320" as="geometry" />')
    p2.append('    </mxCell>')

    # Artifact 1: Web Browser
    p2_a1_html = "&lt;p style=&quot;margin:0px;margin-top:10px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:10px;color:#0369a1;font-weight:bold;&quot;&gt;&amp;laquo;artifact&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;color:#0f172a;&quot;&gt;Web Browser&lt;/b&gt;&lt;/p&gt;&lt;hr style=&quot;border:0;border-top:1px solid #cbd5e1;margin:6px 0;&quot;&gt;&lt;div style=&quot;text-align:left;font-size:10px;color:#334155;line-height:1.45;&quot;&gt;&amp;bull; &lt;b&gt;Clients&lt;/b&gt;: Chrome, Safari, Edge, Firefox&lt;br&gt;&amp;bull; &lt;b&gt;OS&lt;/b&gt;: Windows 11, macOS, iOS, Android&lt;br&gt;&amp;bull; &lt;b&gt;Engine&lt;/b&gt;: React 19 Client Hydration&lt;br&gt;&amp;bull; &lt;b&gt;Local Storage&lt;/b&gt;: AI Concierge Chat History&lt;br&gt;&amp;bull; &lt;b&gt;Security&lt;/b&gt;: HTTP-Only Session Cookies&lt;/div&gt;"
    p2.append(f'    <mxCell id="p2_a1" value="{p2_a1_html}" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.06;darkOpacity2=0.12;size=16;fillColor=#ffffff;strokeColor=#0284c7;strokeWidth=1.5;verticalAlign=top;align=center;spacingLeft=8;spacingRight=8;" vertex="1" parent="p2_n1">')
    p2.append('      <mxGeometry x="25" y="85" width="290" height="210" as="geometry" />')
    p2.append('    </mxCell>')

    # ── NODE 2: WEB / APPLICATION SERVER (Indigo Theme) ──
    p2.append('    <mxCell id="p2_n2" value="&lt;p style=&quot;margin:0px;margin-top:8px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:10px;color:#6366f1;font-weight:bold;&quot;&gt;&amp;laquo;execution environment&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:14px;color:#0f172a;&quot;&gt;Web / Application Server&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#64748b;&quot;&gt;Containerized Node.js 20+ Runtime Tier&lt;/span&gt;&lt;/p&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.08;darkOpacity2=0.15;size=22;fillColor=#f5f3ff;strokeColor=#6366f1;strokeWidth=2;shadow=1;verticalAlign=top;align=center;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="510" y="125" width="340" height="320" as="geometry" />')
    p2.append('    </mxCell>')

    # Artifact 2: ALM Backend Engine
    p2_a2_html = "&lt;p style=&quot;margin:0px;margin-top:10px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:10px;color:#4338ca;font-weight:bold;&quot;&gt;&amp;laquo;artifact&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;color:#0f172a;&quot;&gt;ALM Backend Engine&lt;/b&gt;&lt;/p&gt;&lt;hr style=&quot;border:0;border-top:1px solid #cbd5e1;margin:6px 0;&quot;&gt;&lt;div style=&quot;text-align:left;font-size:10px;color:#334155;line-height:1.45;&quot;&gt;&amp;bull; &lt;b&gt;Framework&lt;/b&gt;: Next.js 16 (App Router SSR)&lt;br&gt;&amp;bull; &lt;b&gt;Endpoints&lt;/b&gt;: Server Actions &amp;amp; Route Handlers&lt;br&gt;&amp;bull; &lt;b&gt;Multi-Worker&lt;/b&gt;: Direct &amp;amp; Inline WebP Compress&lt;br&gt;&amp;bull; &lt;b&gt;Financial Math&lt;/b&gt;: 100% Split Allocation Engine&lt;br&gt;&amp;bull; &lt;b&gt;Data Broker&lt;/b&gt;: Prisma ORM Client Connection&lt;/div&gt;"
    p2.append(f'    <mxCell id="p2_a2" value="{p2_a2_html}" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.06;darkOpacity2=0.12;size=16;fillColor=#ffffff;strokeColor=#6366f1;strokeWidth=1.5;verticalAlign=top;align=center;spacingLeft=8;spacingRight=8;" vertex="1" parent="p2_n2">')
    p2.append('      <mxGeometry x="25" y="85" width="290" height="210" as="geometry" />')
    p2.append('    </mxCell>')

    # ── NODE 3: DATABASE SERVER (Emerald Theme) ──
    p2.append('    <mxCell id="p2_n3" value="&lt;p style=&quot;margin:0px;margin-top:8px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:10px;color:#059669;font-weight:bold;&quot;&gt;&amp;laquo;execution environment&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:14px;color:#0f172a;&quot;&gt;Database Server&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#64748b;&quot;&gt;PostgreSQL 16+ Managed Persistence Tier&lt;/span&gt;&lt;/p&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.08;darkOpacity2=0.15;size=22;fillColor=#ecfdf5;strokeColor=#059669;strokeWidth=2;shadow=1;verticalAlign=top;align=center;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="970" y="125" width="340" height="320" as="geometry" />')
    p2.append('    </mxCell>')

    # Artifact 3: Relational Database
    p2_a3_html = "&lt;p style=&quot;margin:0px;margin-top:10px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:10px;color:#065f46;font-weight:bold;&quot;&gt;&amp;laquo;artifact&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;color:#0f172a;&quot;&gt;Relational Database&lt;/b&gt;&lt;/p&gt;&lt;hr style=&quot;border:0;border-top:1px solid #cbd5e1;margin:6px 0;&quot;&gt;&lt;div style=&quot;text-align:left;font-size:10px;color:#334155;line-height:1.45;&quot;&gt;&amp;bull; &lt;b&gt;RDBMS&lt;/b&gt;: PostgreSQL 16+ Relational DB&lt;br&gt;&amp;bull; &lt;b&gt;Port&lt;/b&gt;: TCP/IP 5432 Connection Pool&lt;br&gt;&amp;bull; &lt;b&gt;Schema&lt;/b&gt;: 18 Normalized Production Tables&lt;br&gt;&amp;bull; &lt;b&gt;Integrity&lt;/b&gt;: ON DELETE CASCADE Constraints&lt;br&gt;&amp;bull; &lt;b&gt;Indexes&lt;/b&gt;: B-Tree Keys (email, event, talent)&lt;/div&gt;"
    p2.append(f'    <mxCell id="p2_a3" value="{p2_a3_html}" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.06;darkOpacity2=0.12;size=16;fillColor=#ffffff;strokeColor=#059669;strokeWidth=1.5;verticalAlign=top;align=center;spacingLeft=8;spacingRight=8;" vertex="1" parent="p2_n3">')
    p2.append('      <mxGeometry x="25" y="85" width="290" height="210" as="geometry" />')
    p2.append('    </mxCell>')

    # Communication Path 1: Client -> Web/App Server
    p2.append('    <mxCell id="p2_path1" value="&lt;span style=&quot;font-size:10px;color:#0369a1;&quot;&gt;&amp;laquo;protocol&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:12px;color:#0f172a;&quot;&gt;HTTPS / TCP-IP&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:9px;color:#64748b;&quot;&gt;Port 443 &amp;bull; TLS 1.3 Encryption&lt;/span&gt;" style="endArrow=none;html=1;strokeColor=#0284c7;strokeWidth=2.5;fontColor=#0f172a;labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" source="p2_n1" target="p2_n2">')
    p2.append('      <mxGeometry y="-8" relative="1" as="geometry" />')
    p2.append('    </mxCell>')

    # Communication Path 2: Web/App Server -> Database Server
    p2.append('    <mxCell id="p2_path2" value="&lt;span style=&quot;font-size:10px;color:#059669;&quot;&gt;&amp;laquo;protocol&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:12px;color:#0f172a;&quot;&gt;SQL / TCP-IP&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:9px;color:#64748b;&quot;&gt;Port 5432 &amp;bull; Prisma Pool&lt;/span&gt;" style="endArrow=none;html=1;strokeColor=#059669;strokeWidth=2.5;fontColor=#0f172a;labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" source="p2_n2" target="p2_n3">')
    p2.append('      <mxGeometry y="-8" relative="1" as="geometry" />')
    p2.append('    </mxCell>')

    # Caption (Bottom)
    p2.append('    <mxCell id="p2_caption" value="Figure 11. UML Deployment Diagram" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=18;fontStyle=2;fontColor=#0f172a;fontFamily=Times New Roman,Arial,sans-serif;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="50" y="465" width="1260" height="35" as="geometry" />')
    p2.append('    </mxCell>')

    # Bottom Architectural Note Bar
    p2.append('    <mxCell id="p2_ftr_bg" value="" style="rounded=1;arcSize=4;fillColor=#0f172a;strokeColor=#1e293b;shadow=1;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="50" y="515" width="1260" height="60" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_ftr_txt" value="&lt;b style=&apos;color:#38bdf8;font-size:11px;&apos;&gt;PHYSICAL DEPLOYMENT TOPOLOGY SPECIFICATION:&lt;/b&gt; &lt;span style=&apos;color:#cbd5e1;font-size:10px;&apos;&gt;&amp;bull; &lt;b&gt;Client Tier&lt;/b&gt;: Multi-device responsive access via modern web browsers over secure TLS 1.3 &amp;bull; &lt;b&gt;App Server Tier&lt;/b&gt;: Node.js 20+ runtime executing Next.js Server-Side Rendering, Server Actions, and sub-250ms direct WebP compression &amp;bull; &lt;b&gt;Database Tier&lt;/b&gt;: Private-network PostgreSQL 16+ instance isolated from direct public traffic, accessed exclusively through connection-pooled Prisma transactions.&lt;/span&gt;" style="text;html=1;align=left;verticalAlign=middle;spacingLeft=16;spacingRight=16;whiteSpace=wrap;" vertex="1" parent="p2_ftr_bg">')
    p2.append('      <mxGeometry x="0" y="0" width="1260" height="60" as="geometry" />')
    p2.append('    </mxCell>')

    p2.append('  </root>')
    p2.append('</mxGraphModel>')

    # Assemble Full multi-page mxfile
    full_xml = f'''<mxfile host="app.diagrams.net">
  <diagram id="Figure11_Canonical" name="Figure 11 (Canonical Minimalist)">
    {"\n".join(p1)}
  </diagram>
  <diagram id="Figure11_Styled_ALM" name="Figure 11 (Styled ALM Topology)">
    {"\n".join(p2)}
  </diagram>
</mxfile>'''

    return full_xml, "\n".join(p1), "\n".join(p2)

if __name__ == '__main__':
    full_xml, p1_content, p2_content = build_deployment_diagrams()
    ET.fromstring(full_xml)
    print("Multi-page Figure 11 Deployment XML is 100% valid XML!")
    
    with open('uml_deployment_diagram_figure11_drawio.xml', 'w', encoding='utf-8') as f:
        f.write(full_xml)
    print("Saved uml_deployment_diagram_figure11_drawio.xml")

    with open('uml_deployment_diagram_canonical_model_only.xml', 'w', encoding='utf-8') as f:
        f.write(p1_content)
    print("Saved uml_deployment_diagram_canonical_model_only.xml")

    with open('uml_deployment_diagram_styled_model_only.xml', 'w', encoding='utf-8') as f:
        f.write(p2_content)
    print("Saved uml_deployment_diagram_styled_model_only.xml")

