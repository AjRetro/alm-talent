import xml.etree.ElementTree as ET

def build_multipage_uml_component_diagram():
    # ─────────────────────────────────────────────────────────────────────────
    # PAGE 1: CANONICAL MINIMALIST (EXACT REPLICA OF FIGURE 10)
    # ─────────────────────────────────────────────────────────────────────────
    p1 = []
    p1.append('<mxGraphModel dx="1200" dy="700" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1140" pageHeight="450" background="#ffffff">')
    p1.append('  <root>')
    p1.append('    <mxCell id="0" />')
    p1.append('    <mxCell id="1" parent="0" />')
    
    # 1. Left Component (Presentation Component)
    p1.append('    <mxCell id="p1_c1" value="&lt;p style=&quot;margin:0px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;&quot;&gt;&amp;laquo;component&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;&quot;&gt;Presentation Component&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#475569;&quot;&gt;(Client UI Layer / Next.js)&lt;/span&gt;&lt;/p&gt;" style="shape=component;whiteSpace=wrap;html=1;rounded=0;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=middle;align=center;" vertex="1" parent="1">')
    p1.append('      <mxGeometry x="60" y="110" width="220" height="120" as="geometry" />')
    p1.append('    </mxCell>')

    # 2. Middle Component (Business Logic Component)
    p1.append('    <mxCell id="p1_c2" value="&lt;p style=&quot;margin:0px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;&quot;&gt;&amp;laquo;component&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;&quot;&gt;Business Logic Component&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#475569;&quot;&gt;(Application Services Layer)&lt;/span&gt;&lt;/p&gt;" style="shape=component;whiteSpace=wrap;html=1;rounded=0;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=middle;align=center;" vertex="1" parent="1">')
    p1.append('      <mxGeometry x="460" y="110" width="220" height="120" as="geometry" />')
    p1.append('    </mxCell>')

    # 3. Right Component (Persistence Component)
    p1.append('    <mxCell id="p1_c3" value="&lt;p style=&quot;margin:0px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;&quot;&gt;&amp;laquo;component&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;&quot;&gt;Persistence Component&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#475569;&quot;&gt;(Data Access &amp;amp; Storage Layer)&lt;/span&gt;&lt;/p&gt;" style="shape=component;whiteSpace=wrap;html=1;rounded=0;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=middle;align=center;" vertex="1" parent="1">')
    p1.append('      <mxGeometry x="860" y="110" width="220" height="120" as="geometry" />')
    p1.append('    </mxCell>')

    # Assembly 1: Between p1_c1 and p1_c2 (REST API)
    # Line from p1_c1 to ball
    p1.append('    <mxCell id="p1_line_c1_ball" value="" style="endArrow=none;html=1;strokeColor=#000000;strokeWidth=1.5;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" source="p1_c1" target="p1_ball1">')
    p1.append('      <mxGeometry relative="1" as="geometry" />')
    p1.append('    </mxCell>')
    
    # Ball 1 (circle)
    p1.append('    <mxCell id="p1_ball1" value="" style="ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;" vertex="1" parent="1">')
    p1.append('      <mxGeometry x="352" y="163" width="14" height="14" as="geometry" />')
    p1.append('    </mxCell>')

    # Socket 1 & Line to p1_c2 (REST API label)
    p1.append('    <mxCell id="p1_line_socket1_c2" value="REST API" style="startArrow=halfCircle;startFill=0;startSize=9;endArrow=none;html=1;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;fontSize=11;fontStyle=0;labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" target="p1_c2">')
    p1.append('      <mxGeometry x="-0.15" y="-2" relative="1" as="geometry">')
    p1.append('        <mxPoint x="360" y="170" as="sourcePoint" />')
    p1.append('      </mxGeometry>')
    p1.append('    </mxCell>')

    # Assembly 2: Between p1_c2 and p1_c3 (Data Access)
    # Line from p1_c2 to ball
    p1.append('    <mxCell id="p1_line_c2_ball" value="" style="endArrow=none;html=1;strokeColor=#000000;strokeWidth=1.5;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" source="p1_c2" target="p1_ball2">')
    p1.append('      <mxGeometry relative="1" as="geometry" />')
    p1.append('    </mxCell>')

    # Ball 2 (circle)
    p1.append('    <mxCell id="p1_ball2" value="" style="ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;" vertex="1" parent="1">')
    p1.append('      <mxGeometry x="752" y="163" width="14" height="14" as="geometry" />')
    p1.append('    </mxCell>')

    # Socket 2 & Arrow to p1_c3 (Data Access label)
    p1.append('    <mxCell id="p1_line_socket2_c3" value="Data Access" style="startArrow=halfCircle;startFill=0;startSize=9;endArrow=classic;endFill=1;html=1;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;fontSize=11;fontStyle=0;labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" target="p1_c3">')
    p1.append('      <mxGeometry x="-0.15" y="-2" relative="1" as="geometry">')
    p1.append('        <mxPoint x="760" y="170" as="sourcePoint" />')
    p1.append('      </mxGeometry>')
    p1.append('    </mxCell>')

    # Caption (Bottom)
    p1.append('    <mxCell id="p1_caption" value="Figure 10. UML Component Diagram" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=17;fontStyle=2;fontColor=#000000;fontFamily=Times New Roman,Arial,sans-serif;" vertex="1" parent="1">')
    p1.append('      <mxGeometry x="60" y="290" width="1020" height="40" as="geometry" />')
    p1.append('    </mxCell>')

    p1.append('  </root>')
    p1.append('</mxGraphModel>')

    # ─────────────────────────────────────────────────────────────────────────
    # PAGE 2: STYLED ALM T.A.L.E.N.T. ARCHITECTURE (EXACT FIGURE 10 LAYOUT + ENRICHED SYSTEM DETAILS)
    # ─────────────────────────────────────────────────────────────────────────
    p2 = []
    p2.append('<mxGraphModel dx="1200" dy="700" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1300" pageHeight="560" background="#ffffff">')
    p2.append('  <root>')
    p2.append('    <mxCell id="0" />')
    p2.append('    <mxCell id="1" parent="0" />')

    # Top Header Bar
    p2.append('    <mxCell id="p2_hdr_bg" value="" style="rounded=1;arcSize=4;fillColor=#0f172a;strokeColor=#1e293b;shadow=1;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="50" y="20" width="1200" height="60" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_hdr_title" value="ALM T.A.L.E.N.T. — UML Component Architecture Diagram" style="text;html=1;align=left;verticalAlign=middle;fontSize=18;fontStyle=1;fontColor=#ffffff;spacingLeft=16;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="55" y="25" width="800" height="28" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_hdr_sub" value="Canonical 3-Tier Specification: Client UI Organisms • Business Logic Services • Relational Persistence Store" style="text;html=1;align=left;verticalAlign=middle;fontSize=11;fontColor=#94a3b8;spacingLeft=16;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="55" y="48" width="850" height="24" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_hdr_badge" value="PROD SPEC v2.4" style="rounded=1;arcSize=20;fillColor=#3b82f6;strokeColor=none;fontSize=10;fontStyle=1;fontColor=#ffffff;align=center;verticalAlign=middle;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="1100" y="34" width="130" height="26" as="geometry" />')
    p2.append('    </mxCell>')

    # 1. Left Component (Presentation Component) - Styled Blue
    p2_c1_html = "&lt;p style=&quot;margin:0px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;color:#0284c7;font-weight:bold;&quot;&gt;&amp;laquo;component&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:14px;color:#0f172a;&quot;&gt;Presentation Component&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#64748b;&quot;&gt;Client UI Tier (React 19 &amp; Next.js App Router)&lt;/span&gt;&lt;/p&gt;&lt;hr style=&quot;border:0;border-top:1px solid #cbd5e1;margin:8px 0;&quot;&gt;&lt;div style=&quot;text-align:left;font-size:10px;color:#334155;line-height:1.4;&quot;&gt;&amp;bull; &lt;b&gt;FloatingChat&lt;/b&gt; (AI Concierge Drawer)&lt;br&gt;&amp;bull; &lt;b&gt;BookingIntakeCard&lt;/b&gt; (3-Step Date Picker)&lt;br&gt;&amp;bull; &lt;b&gt;MasterCalendar&lt;/b&gt; (Universal Drafter)&lt;br&gt;&amp;bull; &lt;b&gt;ReportReviewerTable&lt;/b&gt; (Desktop Review)&lt;br&gt;&amp;bull; &lt;b&gt;TFCalculatorEngine&lt;/b&gt; (100% Split UI)&lt;/div&gt;"
    p2.append(f'    <mxCell id="p2_c1" value="{p2_c1_html}" style="shape=component;whiteSpace=wrap;html=1;rounded=1;arcSize=6;fillColor=#f0f9ff;strokeColor=#0284c7;strokeWidth=2;shadow=1;verticalAlign=top;spacingTop=10;spacingLeft=10;spacingRight=10;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="50" y="120" width="280" height="210" as="geometry" />')
    p2.append('    </mxCell>')

    # 2. Middle Component (Business Logic Component) - Styled Purple
    p2_c2_html = "&lt;p style=&quot;margin:0px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;color:#6366f1;font-weight:bold;&quot;&gt;&amp;laquo;component&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:14px;color:#0f172a;&quot;&gt;Business Logic Component&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#64748b;&quot;&gt;Application Services (Server Actions &amp; APIs)&lt;/span&gt;&lt;/p&gt;&lt;hr style=&quot;border:0;border-top:1px solid #cbd5e1;margin:8px 0;&quot;&gt;&lt;div style=&quot;text-align:left;font-size:10px;color:#334155;line-height:1.4;&quot;&gt;&amp;bull; &lt;b&gt;AIConciergeRAG&lt;/b&gt; (Gemini 1.5 Pipeline)&lt;br&gt;&amp;bull; &lt;b&gt;ConcurrentValidation&lt;/b&gt; (Anti-Double Booking)&lt;br&gt;&amp;bull; &lt;b&gt;BifurcatedTagParser&lt;/b&gt; (@talent vs @role)&lt;br&gt;&amp;bull; &lt;b&gt;MultiWorkerUpload&lt;/b&gt; (WebP &amp; Cloud Fallback)&lt;br&gt;&amp;bull; &lt;b&gt;SplitAllocationEngine&lt;/b&gt; (100% Escrow Math)&lt;/div&gt;"
    p2.append(f'    <mxCell id="p2_c2" value="{p2_c2_html}" style="shape=component;whiteSpace=wrap;html=1;rounded=1;arcSize=6;fillColor=#f5f3ff;strokeColor=#6366f1;strokeWidth=2;shadow=1;verticalAlign=top;spacingTop=10;spacingLeft=10;spacingRight=10;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="510" y="120" width="280" height="210" as="geometry" />')
    p2.append('    </mxCell>')

    # 3. Right Component (Persistence Component) - Styled Emerald
    p2_c3_html = "&lt;p style=&quot;margin:0px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:11px;color:#059669;font-weight:bold;&quot;&gt;&amp;laquo;component&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:14px;color:#0f172a;&quot;&gt;Persistence Component&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#64748b;&quot;&gt;Data Storage Tier (Prisma ORM &amp; PostgreSQL)&lt;/span&gt;&lt;/p&gt;&lt;hr style=&quot;border:0;border-top:1px solid #cbd5e1;margin:8px 0;&quot;&gt;&lt;div style=&quot;text-align:left;font-size:10px;color:#334155;line-height:1.4;&quot;&gt;&amp;bull; &lt;b&gt;PrismaORMClient&lt;/b&gt; (Type-Safe Query Broker)&lt;br&gt;&amp;bull; &lt;b&gt;PostgreSQL 16+ Engine&lt;/b&gt; (TCP/IP Port 5432)&lt;br&gt;&amp;bull; &lt;b&gt;18 Relational Tables&lt;/b&gt; (Cascade Foreign Keys)&lt;br&gt;&amp;bull; &lt;b&gt;Media Storage&lt;/b&gt; (/public/uploads WebP Store)&lt;br&gt;&amp;bull; &lt;b&gt;Atomic $transactions&lt;/b&gt; (Escrow Locking)&lt;/div&gt;"
    p2.append(f'    <mxCell id="p2_c3" value="{p2_c3_html}" style="shape=component;whiteSpace=wrap;html=1;rounded=1;arcSize=6;fillColor=#ecfdf5;strokeColor=#059669;strokeWidth=2;shadow=1;verticalAlign=top;spacingTop=10;spacingLeft=10;spacingRight=10;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="970" y="120" width="280" height="210" as="geometry" />')
    p2.append('    </mxCell>')

    # Assembly 1: REST API between p2_c1 and p2_c2
    p2.append('    <mxCell id="p2_line_c1_ball" value="" style="endArrow=none;html=1;strokeColor=#0284c7;strokeWidth=2;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" source="p2_c1" target="p2_ball1">')
    p2.append('      <mxGeometry relative="1" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_ball1" value="" style="ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#ffffff;strokeColor=#0284c7;strokeWidth=2;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="410" y="217" width="16" height="16" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_line_socket1_c2" value="&lt;b&gt;REST API / Server Actions&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:9px;color:#64748b;&quot;&gt;HTTPS / TLS 1.3&lt;/span&gt;" style="startArrow=halfCircle;startFill=0;startSize=11;endArrow=none;html=1;strokeColor=#6366f1;strokeWidth=2;fontColor=#0f172a;fontSize=11;labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" target="p2_c2">')
    p2.append('      <mxGeometry x="-0.1" y="-4" relative="1" as="geometry">')
    p2.append('        <mxPoint x="420" y="225" as="sourcePoint" />')
    p2.append('      </mxGeometry>')
    p2.append('    </mxCell>')

    # Assembly 2: Data Access between p2_c2 and p2_c3
    p2.append('    <mxCell id="p2_line_c2_ball" value="" style="endArrow=none;html=1;strokeColor=#6366f1;strokeWidth=2;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" source="p2_c2" target="p2_ball2">')
    p2.append('      <mxGeometry relative="1" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_ball2" value="" style="ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#ffffff;strokeColor=#6366f1;strokeWidth=2;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="870" y="217" width="16" height="16" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_line_socket2_c3" value="&lt;b&gt;Data Access / ORM Broker&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:9px;color:#64748b;&quot;&gt;TCP/IP Connection Pool&lt;/span&gt;" style="startArrow=halfCircle;startFill=0;startSize=11;endArrow=classic;endFill=1;html=1;strokeColor=#059669;strokeWidth=2;fontColor=#0f172a;fontSize=11;labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" target="p2_c3">')
    p2.append('      <mxGeometry x="-0.1" y="-4" relative="1" as="geometry">')
    p2.append('        <mxPoint x="880" y="225" as="sourcePoint" />')
    p2.append('      </mxGeometry>')
    p2.append('    </mxCell>')

    # Caption (Bottom)
    p2.append('    <mxCell id="p2_caption" value="Figure 10. UML Component Diagram" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=17;fontStyle=2;fontColor=#0f172a;fontFamily=Times New Roman,Arial,sans-serif;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="50" y="360" width="1200" height="40" as="geometry" />')
    p2.append('    </mxCell>')

    # Footer Notes
    p2.append('    <mxCell id="p2_ftr_bg" value="" style="rounded=1;arcSize=4;fillColor=#0f172a;strokeColor=#1e293b;" vertex="1" parent="1">')
    p2.append('      <mxGeometry x="50" y="420" width="1200" height="50" as="geometry" />')
    p2.append('    </mxCell>')
    p2.append('    <mxCell id="p2_ftr_txt" value="&lt;b style=&apos;color:#38bdf8;font-size:11px;&apos;&gt;ARCHITECTURAL PRINCIPLE:&lt;/b&gt; &lt;span style=&apos;color:#cbd5e1;font-size:10px;&apos;&gt;Strict three-tier decoupling: Presentation components access Business Logic solely through REST APIs &amp;amp; Next.js Server Actions. Application services query persistent storage exclusively through the Prisma ORM Broker and atomic PostgreSQL connection pool.&lt;/span&gt;" style="text;html=1;align=left;verticalAlign=middle;spacingLeft=16;spacingRight=16;whiteSpace=wrap;" vertex="1" parent="p2_ftr_bg">')
    p2.append('      <mxGeometry x="0" y="0" width="1200" height="50" as="geometry" />')
    p2.append('    </mxCell>')

    p2.append('  </root>')
    p2.append('</mxGraphModel>')

    # Assemble Full mxfile
    full_xml = f'''<mxfile host="app.diagrams.net">
  <diagram id="Figure10_Canonical" name="Figure 10 (Canonical Minimalist)">
    {"\n".join(p1)}
  </diagram>
  <diagram id="Figure10_Styled_ALM" name="Figure 10 (Styled ALM Architecture)">
    {"\n".join(p2)}
  </diagram>
</mxfile>'''

    return full_xml, "\n".join(p1), "\n".join(p2)

if __name__ == '__main__':
    full_xml, p1_content, p2_content = build_multipage_uml_component_diagram()
    ET.fromstring(full_xml)
    print("Multi-page Figure 10 XML is 100% valid XML!")
    
    with open('uml_component_diagram_figure10_drawio.xml', 'w', encoding='utf-8') as f:
        f.write(full_xml)
    print("Saved uml_component_diagram_figure10_drawio.xml")

    with open('uml_component_diagram_canonical_model_only.xml', 'w', encoding='utf-8') as f:
        f.write(p1_content)
    print("Saved uml_component_diagram_canonical_model_only.xml")

    with open('uml_component_diagram_styled_model_only.xml', 'w', encoding='utf-8') as f:
        f.write(p2_content)
    print("Saved uml_component_diagram_styled_model_only.xml")

