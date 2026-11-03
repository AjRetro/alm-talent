import xml.etree.ElementTree as ET

def generate_figure10_diagram():
    # Widths & Coordinates
    # Canvas: 1100 x 450
    # Box 1: x=60, y=120, w=220, h=130
    # Assembly 1: x=280 to x=460 (midpoint x=370)
    # Box 2: x=460, y=120, w=220, h=130
    # Assembly 2: x=680 to x=860 (midpoint x=770)
    # Box 3: x=860, y=120, w=220, h=130
    # Caption: y=310
    
    xml = ['<mxGraphModel dx="1200" dy="700" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1140" pageHeight="450" background="#ffffff">']
    xml.append('  <root>')
    xml.append('    <mxCell id="0" />')
    xml.append('    <mxCell id="1" parent="0" />')
    
    # ── 1. PRESENTATION COMPONENT (LEFT) ──
    xml.append('    <mxCell id="comp_pres" value="&lt;p style=&quot;margin:0px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:12px;&quot;&gt;&amp;laquo;component&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;&quot;&gt;Presentation Component&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#555555;&quot;&gt;(Client UI Layer / Next.js)&lt;/span&gt;&lt;/p&gt;" style="shape=component;whiteSpace=wrap;html=1;rounded=0;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=middle;align=center;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="60" y="120" width="220" height="130" as="geometry" />')
    xml.append('    </mxCell>')
    
    # ── 2. BUSINESS LOGIC COMPONENT (MIDDLE) ──
    xml.append('    <mxCell id="comp_logic" value="&lt;p style=&quot;margin:0px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:12px;&quot;&gt;&amp;laquo;component&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;&quot;&gt;Business Logic Component&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#555555;&quot;&gt;(Application Services / Actions)&lt;/span&gt;&lt;/p&gt;" style="shape=component;whiteSpace=wrap;html=1;rounded=0;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=middle;align=center;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="460" y="120" width="220" height="130" as="geometry" />')
    xml.append('    </mxCell>')

    # ── 3. PERSISTENCE COMPONENT (RIGHT) ──
    xml.append('    <mxCell id="comp_persist" value="&lt;p style=&quot;margin:0px;text-align:center;&quot;&gt;&lt;span style=&quot;font-size:12px;&quot;&gt;&amp;laquo;component&amp;raquo;&lt;/span&gt;&lt;br&gt;&lt;b style=&quot;font-size:13px;&quot;&gt;Persistence Component&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size:10px;color:#555555;&quot;&gt;(Data Access / PostgreSQL)&lt;/span&gt;&lt;/p&gt;" style="shape=component;whiteSpace=wrap;html=1;rounded=0;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;verticalAlign=middle;align=center;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="860" y="120" width="220" height="130" as="geometry" />')
    xml.append('    </mxCell>')

    # ── ASSEMBLY 1: BETWEEN COMP_PRES AND COMP_LOGIC (REST API) ──
    # Line from comp_pres (x=280, y=185) to Ball (x=362, y=185)
    xml.append('    <mxCell id="line_pres_to_ball" value="" style="endArrow=none;html=1;strokeColor=#000000;strokeWidth=1.5;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" source="comp_pres" target="ball_rest">')
    xml.append('      <mxGeometry relative="1" as="geometry" />')
    xml.append('    </mxCell>')
    
    # Ball (circle, 14x14) at x=358, y=178
    xml.append('    <mxCell id="ball_rest" value="" style="ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="358" y="178" width="14" height="14" as="geometry" />')
    xml.append('    </mxCell>')

    # Socket (arc opening to the left around ball, 24x24) at x=357, y=173
    # In draw.io, an arc opening to the left is an ellipse with startAngle=0.75, endAngle=0.25 or shape=arc
    # Alternatively, endArrow=halfCircle on an edge coming from comp_logic!
    # Let's use edge with endArrow=halfCircle;endFill=0;
    xml.append('    <mxCell id="line_logic_to_socket" value="REST API" style="endArrow=halfCircle;endFill=0;endSize=10;html=1;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;fontSize=11;fontStyle=0;labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;exitX=0;exitY=0.5;exitDx=0;exitDy=0;" edge="1" parent="1" source="comp_logic">')
    xml.append('      <mxGeometry x="0.2" y="-2" relative="1" as="geometry">')
    xml.append('        <mxPoint x="372" y="185" as="targetPoint" />')
    xml.append('      </mxGeometry>')
    xml.append('    </mxCell>')

    # ── ASSEMBLY 2: BETWEEN COMP_LOGIC AND COMP_PERSIST (DATA ACCESS) ──
    # Line from comp_logic (x=680, y=185) to Ball (x=762, y=185)
    xml.append('    <mxCell id="line_logic_to_ball" value="" style="endArrow=none;html=1;strokeColor=#000000;strokeWidth=1.5;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" source="comp_logic" target="ball_data">')
    xml.append('      <mxGeometry relative="1" as="geometry" />')
    xml.append('    </mxCell>')

    # Ball 2 (circle, 14x14) at x=758, y=178
    xml.append('    <mxCell id="ball_data" value="" style="ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="758" y="178" width="14" height="14" as="geometry" />')
    xml.append('    </mxCell>')

    # Socket & Arrow to comp_persist
    # Socket around ball_data, and line with arrow pointing into comp_persist!
    xml.append('    <mxCell id="line_socket_to_persist" value="Data Access" style="startArrow=halfCircle;startFill=0;startSize=10;endArrow=classic;endFill=1;html=1;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;fontSize=11;fontStyle=0;labelPosition=center;verticalLabelPosition=top;align=center;verticalAlign=bottom;entryX=0;entryY=0.5;entryDx=0;entryDy=0;" edge="1" parent="1" target="comp_persist">')
    xml.append('      <mxGeometry x="-0.1" y="-2" relative="1" as="geometry">')
    xml.append('        <mxPoint x="765" y="185" as="sourcePoint" />')
    xml.append('      </mxGeometry>')
    xml.append('    </mxCell>')

    # ── CAPTION (BOTTOM) ──
    xml.append('    <mxCell id="caption" value="Figure 10. UML Component Diagram" style="text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontSize=16;fontStyle=2;fontColor=#000000;" vertex="1" parent="1">')
    xml.append('      <mxGeometry x="60" y="320" width="1020" height="40" as="geometry" />')
    xml.append('    </mxCell>')

    xml.append('  </root>')
    xml.append('</mxGraphModel>')

    content = "\n".join(xml)
    full_file = f'<mxfile host="app.diagrams.net">\n  <diagram id="Figure10ComponentDiagram" name="Figure 10. UML Component Diagram">\n    {content}\n  </diagram>\n</mxfile>'
    return full_file, content

if __name__ == '__main__':
    full_file, content = generate_figure10_diagram()
    ET.fromstring(full_file)
    print("Figure 10 XML is 100% valid XML!")
    
    with open('figure10_uml_component_diagram_drawio.xml', 'w', encoding='utf-8') as f:
        f.write(full_file)
    print("Saved figure10_uml_component_diagram_drawio.xml")

