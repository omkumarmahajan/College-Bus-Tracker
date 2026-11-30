import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches

os.makedirs('document/figures', exist_ok=True)

def setup_ax(w=8.5, h=4.2):
    fig, ax = plt.subplots(figsize=(w, h), dpi=300)
    ax.axis('off')
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    return fig, ax

# 1. Architecture Overview (Compact 8.5 x 4.0)
def draw_architecture():
    fig, ax = setup_ax(8.5, 4.0)
    # Client Tier
    rect1 = patches.FancyBboxPatch((4, 10), 26, 80, boxstyle="round,pad=1", ec="#0f172a", fc="#f8fafc", lw=1.5)
    ax.add_patch(rect1)
    ax.text(17, 83, "PRESENTATION TIER", ha="center", va="center", weight="bold", fontsize=9, family="Times New Roman")
    ax.text(17, 75, "(React 19 + Vite)", ha="center", va="center", fontstyle="italic", fontsize=8, family="Times New Roman")
    ax.text(17, 45, "• Student Dashboard\n• Driver Touch Cockpit\n• Admin Fleet Console\n• SVG Route Visualizer\n• Auth & Socket Context", ha="center", va="center", fontsize=8, family="Times New Roman")
    
    # Logic Tier
    rect2 = patches.FancyBboxPatch((37, 10), 26, 80, boxstyle="round,pad=1", ec="#0f172a", fc="#f8fafc", lw=1.5)
    ax.add_patch(rect2)
    ax.text(50, 83, "APPLICATION TIER", ha="center", va="center", weight="bold", fontsize=9, family="Times New Roman")
    ax.text(50, 75, "(Node.js + Express.js)", ha="center", va="center", fontstyle="italic", fontsize=8, family="Times New Roman")
    ax.text(50, 45, "• REST API Endpoints\n• JWT Auth Middleware\n• Transit Business Logic\n• Socket.IO Event Engine\n• Stop ETA Calculator", ha="center", va="center", fontsize=8, family="Times New Roman")
    
    # Data Tier
    rect3 = patches.FancyBboxPatch((70, 10), 26, 80, boxstyle="round,pad=1", ec="#0f172a", fc="#f8fafc", lw=1.5)
    ax.add_patch(rect3)
    ax.text(83, 83, "DATABASE TIER", ha="center", va="center", weight="bold", fontsize=9, family="Times New Roman")
    ax.text(83, 75, "(MongoDB Atlas Cloud)", ha="center", va="center", fontstyle="italic", fontsize=8, family="Times New Roman")
    ax.text(83, 45, "• Users Collection\n• Buses Collection\n• Routes & Stops\n• Transit Schedules\n• Campus Bulletins", ha="center", va="center", fontsize=8, family="Times New Roman")
    
    # Connecting Arrows
    ax.annotate("", xy=(37, 50), xytext=(30, 50), arrowprops=dict(arrowstyle="<->", lw=1.5, color="#0f172a"))
    ax.text(33.5, 54, "REST / WS", ha="center", va="bottom", fontsize=7.5, weight="bold", family="Times New Roman")
    
    ax.annotate("", xy=(70, 50), xytext=(63, 50), arrowprops=dict(arrowstyle="<->", lw=1.5, color="#0f172a"))
    ax.text(66.5, 54, "Mongoose", ha="center", va="bottom", fontsize=7.5, weight="bold", family="Times New Roman")

    plt.tight_layout()
    plt.savefig('document/figures/fig1_1_architecture.png', dpi=300, bbox_inches='tight')
    plt.close()

# 2. DFD Level 0 (Context Diagram - Compact 8.5 x 3.8)
def draw_dfd0():
    fig, ax = setup_ax(8.5, 3.8)
    proc = patches.Circle((50, 50), 16, ec="#0f172a", fc="#f8fafc", lw=1.5)
    ax.add_patch(proc)
    ax.text(50, 50, "0.0\nCollege Bus\nTracker System", ha="center", va="center", weight="bold", fontsize=9.5, family="Times New Roman")

    # Driver
    e_driver = patches.Rectangle((4, 38), 18, 24, ec="#0f172a", fc="#f1f5f9", lw=1.5)
    ax.add_patch(e_driver)
    ax.text(13, 50, "DRIVER", ha="center", va="center", weight="bold", fontsize=9, family="Times New Roman")

    # Student
    e_student = patches.Rectangle((78, 38), 18, 24, ec="#0f172a", fc="#f1f5f9", lw=1.5)
    ax.add_patch(e_student)
    ax.text(87, 50, "STUDENT", ha="center", va="center", weight="bold", fontsize=9, family="Times New Roman")

    # Admin
    e_admin = patches.Rectangle((41, 80), 18, 16, ec="#0f172a", fc="#f1f5f9", lw=1.5)
    ax.add_patch(e_admin)
    ax.text(50, 88, "ADMIN", ha="center", va="center", weight="bold", fontsize=9, family="Times New Roman")

    # Arrows
    ax.annotate("", xy=(34, 54), xytext=(22, 54), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0f172a"))
    ax.text(28, 57, "Stop progression", ha="center", fontsize=7, family="Times New Roman")

    ax.annotate("", xy=(22, 46), xytext=(34, 46), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0f172a"))
    ax.text(28, 41, "Shift route state", ha="center", fontsize=7, family="Times New Roman")

    ax.annotate("", xy=(78, 54), xytext=(66, 54), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0f172a"))
    ax.text(72, 57, "Live ETA & Stops", ha="center", fontsize=7, family="Times New Roman")

    ax.annotate("", xy=(66, 46), xytext=(78, 46), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0f172a"))
    ax.text(72, 41, "Bus schedule request", ha="center", fontsize=7, family="Times New Roman")

    ax.annotate("", xy=(46, 66), xytext=(46, 80), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0f172a"))
    ax.text(37, 73, "Manage fleet", ha="right", fontsize=7, family="Times New Roman")

    ax.annotate("", xy=(54, 80), xytext=(54, 66), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0f172a"))
    ax.text(63, 73, "Fleet statistics", ha="left", fontsize=7, family="Times New Roman")

    plt.tight_layout()
    plt.savefig('document/figures/fig3_1_dfd0.png', dpi=300, bbox_inches='tight')
    plt.close()

# 3. DFD Level 1 (Compact 8.5 x 4.0)
def draw_dfd1():
    fig, ax = setup_ax(8.5, 4.0)
    procs = [
        ("1.0", "Auth &\nSession", 18, 72),
        ("2.0", "Fleet &\nRoutes", 48, 72),
        ("3.0", "Telemetry\nDispatch", 18, 26),
        ("4.0", "Real-Time\nBroadcast", 48, 26),
    ]
    for num, label, x, y in procs:
        c = patches.Circle((x, y), 9.5, ec="#0f172a", fc="#f8fafc", lw=1.5)
        ax.add_patch(c)
        ax.text(x, y, f"{num}\n{label}", ha="center", va="center", weight="bold", fontsize=7.5, family="Times New Roman")

    ds1 = patches.Rectangle((74, 68), 22, 10, ec="#0f172a", fc="#ffffff", lw=1.2)
    ax.add_patch(ds1)
    ax.text(85, 73, "D1: Users & Auth", ha="center", va="center", fontsize=7.5, family="Times New Roman")

    ds2 = patches.Rectangle((74, 45), 22, 10, ec="#0f172a", fc="#ffffff", lw=1.2)
    ax.add_patch(ds2)
    ax.text(85, 50, "D2: Buses & Routes", ha="center", va="center", fontsize=7.5, family="Times New Roman")

    ds3 = patches.Rectangle((74, 21), 22, 10, ec="#0f172a", fc="#ffffff", lw=1.2)
    ax.add_patch(ds3)
    ax.text(85, 26, "D3: Telemetry Logs", ha="center", va="center", fontsize=7.5, family="Times New Roman")

    driver = patches.Rectangle((2, 42), 11, 15, ec="#0f172a", fc="#f1f5f9", lw=1.2)
    ax.add_patch(driver)
    ax.text(7.5, 49.5, "DRIVER", ha="center", va="center", weight="bold", fontsize=7.5, family="Times New Roman")

    student = patches.Rectangle((32, 2), 15, 11, ec="#0f172a", fc="#f1f5f9", lw=1.2)
    ax.add_patch(student)
    ax.text(39.5, 7.5, "STUDENT", ha="center", va="center", weight="bold", fontsize=7.5, family="Times New Roman")

    ax.annotate("", xy=(18, 35.5), xytext=(18, 62.5), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.annotate("", xy=(38.5, 26), xytext=(27.5, 26), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.annotate("", xy=(13, 49.5), xytext=(18, 35.5), arrowprops=dict(arrowstyle="<-", lw=1.2))
    ax.annotate("", xy=(39.5, 13), xytext=(48, 16.5), arrowprops=dict(arrowstyle="<-", lw=1.2))
    ax.annotate("", xy=(74, 72), xytext=(27.5, 72), arrowprops=dict(arrowstyle="<->", lw=1.2))
    ax.annotate("", xy=(74, 50), xytext=(57.5, 72), arrowprops=dict(arrowstyle="<->", lw=1.2))
    ax.annotate("", xy=(74, 26), xytext=(57.5, 26), arrowprops=dict(arrowstyle="<->", lw=1.2))

    plt.tight_layout()
    plt.savefig('document/figures/fig3_2_dfd1.png', dpi=300, bbox_inches='tight')
    plt.close()

# 4. Use Case Diagram (Compact 8.5 x 4.2)
def draw_usecase():
    fig, ax = setup_ax(8.5, 4.2)
    def draw_actor(x, y, label):
        ax.plot([x], [y+4], 'o', color="#0f172a", markersize=8)
        ax.plot([x, x], [y+1, y-3], color="#0f172a", lw=1.6)
        ax.plot([x-2.5, x+2.5], [y-0.5, y-0.5], color="#0f172a", lw=1.6)
        ax.plot([x, x-2], [y-3, y-7], color="#0f172a", lw=1.6)
        ax.plot([x, x+2], [y-3, y-7], color="#0f172a", lw=1.6)
        ax.text(x, y-10, label, ha="center", weight="bold", fontsize=8, family="Times New Roman")

    draw_actor(7, 72, "Student")
    draw_actor(7, 24, "Driver")
    draw_actor(93, 48, "Administrator")

    cases = [
        ("Login / Quick Auth", 50, 88),
        ("View Live Bus Location & ETA", 50, 74),
        ("Browse Routes & Schedules", 50, 60),
        ("Start Trip & Advance Stop", 50, 46),
        ("Report Traffic Delay & Reason", 50, 32),
        ("Manage Fleet, Routes & Stops", 50, 18),
        ("Broadcast Emergency Alerts", 50, 4)
    ]
    for text, cx, cy in cases:
        ellipse = patches.Ellipse((cx, cy), 34, 9, ec="#0f172a", fc="#f8fafc", lw=1.2)
        ax.add_patch(ellipse)
        ax.text(cx, cy, text, ha="center", va="center", fontsize=7.5, family="Times New Roman")

    for cy in [88, 74, 60]:
        ax.plot([11, 33], [70, cy], color="#334155", lw=1, ls="--")
    for cy in [88, 60, 46, 32]:
        ax.plot([11, 33], [24, cy], color="#334155", lw=1, ls="--")
    for cy in [88, 60, 18, 4]:
        ax.plot([89, 67], [48, cy], color="#334155", lw=1, ls="--")

    plt.tight_layout()
    plt.savefig('document/figures/fig3_4_usecase.png', dpi=300, bbox_inches='tight')
    plt.close()

# 5. ER Diagram (Compact 9.0 x 4.6)
def draw_er():
    fig, ax = setup_ax(9.0, 4.6)
    def draw_entity(x, y, w, h, name, attrs):
        box = patches.Rectangle((x, y), w, h, ec="#0f172a", fc="#ffffff", lw=1.4)
        ax.add_patch(box)
        hdr = patches.Rectangle((x, y+h-6), w, 6, ec="#0f172a", fc="#0f172a")
        ax.add_patch(hdr)
        ax.text(x+w/2, y+h-3, name, ha="center", va="center", color="#ffffff", weight="bold", fontsize=8, family="Times New Roman")
        for idx, att in enumerate(attrs):
            ax.text(x+1.5, y+h-9-idx*4.2, att, va="center", fontsize=6.8, family="Times New Roman")

    draw_entity(3, 50, 28, 46, "USER", [
        "PK _id: String",
        "name: String",
        "email: String (Unique)",
        "password: String (Bcrypt)",
        "role: 'student'|'driver'|'admin'",
        "assignedBusId: String",
        "assignedStopId: String",
        "phone: String"
    ])

    draw_entity(36, 50, 28, 46, "BUS", [
        "PK _id: String",
        "busNumber: String (Unique)",
        "registrationNumber: String",
        "capacity: Number",
        "currentOccupancy: Number",
        "FK driverId: String",
        "FK routeId: String",
        "status: String",
        "currentStopName: String"
    ])

    draw_entity(69, 50, 28, 46, "ROUTE", [
        "PK _id: String",
        "routeName: String",
        "description: String",
        "totalDistanceKm: Number",
        "color: String",
        "stops: Array<RouteStop>",
        "createdAt: Date"
    ])

    draw_entity(3, 3, 28, 42, "STOP", [
        "PK _id: String",
        "name: String",
        "landmark: String",
        "estimatedTimeFromPrev: Number",
        "latitude: Number",
        "longitude: Number"
    ])

    draw_entity(36, 3, 28, 42, "SCHEDULE", [
        "PK _id: String",
        "FK busId: String",
        "busNumber: String",
        "departureTime: String",
        "arrivalTime: String",
        "type: 'morning'|'evening'",
        "days: Array<String>"
    ])

    draw_entity(69, 3, 28, 42, "ANNOUNCEMENT", [
        "PK _id: String",
        "title: String",
        "message: String",
        "priority: 'normal'|'urgent'",
        "targetRole: 'all'|'driver'",
        "createdBy: String",
        "createdAt: Date"
    ])

    ax.annotate("", xy=(36, 73), xytext=(31, 73), arrowprops=dict(arrowstyle="<->", lw=1.2))
    ax.text(33.5, 75, "1 : 1", ha="center", fontsize=7, weight="bold", family="Times New Roman")

    ax.annotate("", xy=(69, 73), xytext=(64, 73), arrowprops=dict(arrowstyle="<->", lw=1.2))
    ax.text(66.5, 75, "N : 1", ha="center", fontsize=7, weight="bold", family="Times New Roman")

    ax.annotate("", xy=(50, 45), xytext=(50, 50), arrowprops=dict(arrowstyle="<->", lw=1.2))
    ax.text(52, 47, "1 : N", ha="left", fontsize=7, weight="bold", family="Times New Roman")

    plt.tight_layout()
    plt.savefig('document/figures/fig3_6_er_diagram.png', dpi=300, bbox_inches='tight')
    plt.close()

# 6. Sequence Diagram (Compact 8.5 x 4.0)
def draw_sequence():
    fig, ax = setup_ax(8.5, 4.0)
    cols = [
        ("Driver UI", 15),
        ("Express REST API", 38),
        ("MongoDB Atlas", 62),
        ("Socket.IO Engine", 85)
    ]
    for name, x in cols:
        box = patches.Rectangle((x-10, 88), 20, 8, ec="#0f172a", fc="#f8fafc", lw=1.2)
        ax.add_patch(box)
        ax.text(x, 92, name, ha="center", va="center", weight="bold", fontsize=7.5, family="Times New Roman")
        ax.plot([x, x], [88, 5], color="#94a3b8", lw=1, ls="--")

    msgs = [
        (15, 38, 78, "POST /api/buses/:id/advance-stop", "->"),
        (38, 62, 66, "Bus.findByIdAndUpdate()", "->"),
        (62, 38, 54, "Updated Bus Document", "-->"),
        (38, 85, 42, "io.emit('bus_updated', data)", "->"),
        (85, 15, 30, "Broadcast to Connected Clients", "-->"),
        (38, 15, 18, "HTTP 200 { message: 'Success' }", "-->")
    ]
    for x1, x2, y, txt, arrow in msgs:
        ax.annotate("", xy=(x2, y), xytext=(x1, y), arrowprops=dict(arrowstyle="->" if arrow=="->" else "-|>", lw=1.2, ls="solid" if arrow=="->" else "dashed", color="#0f172a"))
        ax.text((x1+x2)/2, y+2.5, txt, ha="center", fontsize=7, family="Times New Roman")

    plt.tight_layout()
    plt.savefig('document/figures/fig3_5_sequence.png', dpi=300, bbox_inches='tight')
    plt.close()

# 7. State Machine Diagram (Compact 8.5 x 3.2)
def draw_statemachine():
    fig, ax = setup_ax(8.5, 3.2)
    states = [
        ("Not Started", 14, 55),
        ("Running", 45, 55),
        ("Delayed", 45, 15),
        ("Completed", 82, 55),
    ]
    for label, x, y in states:
        box = patches.FancyBboxPatch((x-11, y-10), 22, 20, boxstyle="round,pad=1", ec="#0f172a", fc="#f8fafc", lw=1.4)
        ax.add_patch(box)
        ax.text(x, y, label, ha="center", va="center", weight="bold", fontsize=8.5, family="Times New Roman")

    ax.annotate("", xy=(34, 55), xytext=(25, 55), arrowprops=dict(arrowstyle="->", lw=1.3))
    ax.text(29.5, 59, "startTrip()", ha="center", fontsize=7, family="Times New Roman")

    ax.annotate("", xy=(48, 25), xytext=(48, 45), arrowprops=dict(arrowstyle="->", lw=1.3))
    ax.text(50, 35, "reportDelay()", ha="left", fontsize=7, family="Times New Roman")

    ax.annotate("", xy=(42, 45), xytext=(42, 25), arrowprops=dict(arrowstyle="->", lw=1.3))
    ax.text(40, 35, "advanceStop()", ha="right", fontsize=7, family="Times New Roman")

    ax.annotate("", xy=(71, 55), xytext=(56, 55), arrowprops=dict(arrowstyle="->", lw=1.3))
    ax.text(63.5, 59, "endTrip()", ha="center", fontsize=7, family="Times New Roman")

    plt.tight_layout()
    plt.savefig('document/figures/fig3_8_statemachine.png', dpi=300, bbox_inches='tight')
    plt.close()

# 8. Flowchart of Core Transit Logic (Redesigned Compact Horizontal/2-column Flow 8.5 x 4.2)
def draw_flowchart():
    fig, ax = setup_ax(8.5, 4.2)
    # Stage 1 (Left to Right, Row 1)
    # Start -> Select Bus -> Start Trip -> Bus Running
    nodes_row1 = [
        ("Driver Launches Portal\n(Mobile Web SPA)", 12, 75, "oval"),
        ("Select Assigned Bus\n& Verified Route", 38, 75, "rect"),
        ("Tap 'Start Trip'\nAction in Cockpit", 64, 75, "rect"),
        ("Bus Status -> 'Running'\nCurrent Stop = Stop[0]", 88, 75, "rect"),
    ]
    # Stage 2 (Right to Left, Row 2)
    # Reached Stop? -> Advance Stop -> All Stops Done? -> Trip Completed
    nodes_row2 = [
        ("Driver Taps\n'Reached Next Stop'?", 88, 25, "diamond"),
        ("Advance Stop Pointer &\nRecalculate Arrival ETA", 64, 25, "rect"),
        ("All Route Stops\nTraversed?", 38, 25, "diamond"),
        ("Trip Marked 'Completed'\nReset Driver Shift", 12, 25, "oval"),
    ]
    
    for text, cx, cy, shape in nodes_row1 + nodes_row2:
        if shape == "oval":
            patch = patches.FancyBboxPatch((cx-10, cy-10), 20, 20, boxstyle="round,pad=1", ec="#0f172a", fc="#f8fafc", lw=1.3)
        elif shape == "diamond":
            patch = patches.RegularPolygon((cx, cy), numVertices=4, radius=12, orientation=0, ec="#0f172a", fc="#f8fafc", lw=1.3)
        else:
            patch = patches.Rectangle((cx-10.5, cy-9), 21, 18, ec="#0f172a", fc="#f8fafc", lw=1.3)
        ax.add_patch(patch)
        ax.text(cx, cy, text, ha="center", va="center", fontsize=6.8, family="Times New Roman")

    # Connectors Row 1
    ax.annotate("", xy=(27.5, 75), xytext=(22, 75), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.annotate("", xy=(53.5, 75), xytext=(48.5, 75), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.annotate("", xy=(77.5, 75), xytext=(74.5, 75), arrowprops=dict(arrowstyle="->", lw=1.2))

    # Drop from Row 1 to Row 2
    ax.annotate("", xy=(88, 37), xytext=(88, 66), arrowprops=dict(arrowstyle="->", lw=1.2))

    # Connectors Row 2
    ax.annotate("", xy=(74.5, 25), xytext=(76, 25), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.annotate("", xy=(50, 25), xytext=(53.5, 25), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.annotate("", xy=(22, 25), xytext=(26, 25), arrowprops=dict(arrowstyle="->", lw=1.2))

    plt.tight_layout()
    plt.savefig('document/figures/fig4_1_flowchart.png', dpi=300, bbox_inches='tight')
    plt.close()

print('Regenerating all 8 diagrams with compact non-clipping dimensions...')
draw_architecture()
draw_dfd0()
draw_dfd1()
draw_usecase()
draw_er()
draw_sequence()
draw_statemachine()
draw_flowchart()
print('All diagrams regenerated cleanly!')
